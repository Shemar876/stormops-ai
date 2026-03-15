const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');
require('dotenv').config();

const { uploadBufferToBlob, blobEnabled } = require('./blob');
const { pool, dbEnabled } = require('./db');
const { ensureLocalDirs, readLocalIncidents, writeLocalIncidents, localUploadDir, toPublicUrlFromLocalPath } = require('./localStore');
const { encodeGeoHash, normalizeWhat3Words } = require('./utils');
const { getEquipmentRecommendation, getPriorityScore } = require('./aiRules');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || '';

ensureLocalDirs();

const corsOrigins = FRONTEND_URL
  ? FRONTEND_URL.split(',').map((v) => v.trim()).filter(Boolean)
  : true;

app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(localUploadDir));

const storage = blobEnabled
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, localUploadDir),
      filename: (_req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}-${safeName}`);
      },
    });

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
});

function buildRecordFromBody(body, attachmentMeta = {}) {
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);

  return {
    title: body.title,
    type: body.type || 'Blocked Road',
    severity: body.severity || 'Medium',
    description: body.description || '',
    locationName: body.locationName || '',
    latitude,
    longitude,
    reporterRole: body.reporterRole || 'Citizen',
    what3wordsRef: normalizeWhat3Words(body.what3wordsRef || '') || undefined,
    referenceCode: encodeGeoHash(latitude, longitude).toUpperCase(),
    ...attachmentMeta,
  };
}

function validateRecordInput(body) {
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  if (!body.title || Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return 'title, latitude, and longitude are required';
  }
  return null;
}

function toPublicIncident(record, req) {
  const attachmentUrl = record.attachmentUrl
    ? record.attachmentUrl.startsWith('http')
      ? record.attachmentUrl
      : `${req.protocol}://${req.get('host')}${record.attachmentUrl}`
    : undefined;

  return {
    ...record,
    attachmentUrl,
  };
}

async function fetchDbIncidents() {
  const result = await pool.query(`
    SELECT
      i.id,
      i.title,
      i.type,
      i.severity,
      i.description,
      i.location_name AS "locationName",
      i.latitude,
      i.longitude,
      i.status,
      i.reporter_role AS "reporterRole",
      i.created_at AS "createdAt",
      i.reference_code AS "referenceCode",
      i.what3words_ref AS "what3wordsRef",
      i.attachment_name AS "attachmentName",
      i.attachment_kind AS "attachmentKind",
      i.attachment_url AS "attachmentUrl",
      i.priority_score AS "priorityScore",
      i.recommended_equipment AS "recommendedEquipment"
    FROM incidents i
    ORDER BY i.created_at DESC
  `);
  return result.rows;
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'stormops-backend',
    storageMode: dbEnabled ? 'postgres' : 'local-json',
    uploadsMode: blobEnabled ? 'azure-blob' : 'local-disk',
  });
});

app.get('/api/config', (_req, res) => {
  res.json({
    storageMode: dbEnabled ? 'postgres' : 'local-json',
    uploadsMode: blobEnabled ? 'azure-blob' : 'local-disk',
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email = '', role = 'Responder' } = req.body || {};
  res.json({
    ok: true,
    user: {
      id: nanoid(10),
      email,
      role,
      name: email ? email.split('@')[0] : 'stormops-user',
    },
  });
});

app.get('/api/incidents', async (req, res) => {
  try {
    const incidents = dbEnabled ? await fetchDbIncidents() : readLocalIncidents();
    const ordered = incidents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(ordered.map((item) => toPublicIncident(item, req)));
  } catch (error) {
    console.error('Failed to load incidents', error);
    res.status(500).json({ message: 'Failed to load incidents' });
  }
});

app.post('/api/incidents', upload.single('attachment'), async (req, res) => {
  try {
    const validationError = validateRecordInput(req.body || {});
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const attachment = req.file;
    let attachmentName;
    let attachmentKind;
    let attachmentUrl;

    if (attachment) {
      attachmentName = attachment.originalname;
      attachmentKind = attachment.mimetype?.startsWith('video/') ? 'video' : 'image';

      if (blobEnabled) {
        attachmentUrl = await uploadBufferToBlob(
          attachment.buffer,
          attachment.originalname,
          attachment.mimetype,
        );
      } else {
        attachmentUrl = toPublicUrlFromLocalPath(attachment.filename);
      }
    }

    const recordInput = buildRecordFromBody(req.body || {}, {
      attachmentName,
      attachmentKind,
      attachmentUrl,
    });

    const priorityScore = getPriorityScore(recordInput.type, recordInput.severity);
    const recommendedEquipment = getEquipmentRecommendation(recordInput.type, recordInput.severity);

    if (dbEnabled) {
      const result = await pool.query(
        `INSERT INTO incidents (
          title, type, severity, description, location_name, latitude, longitude,
          status, reporter_role, created_at, reference_code, what3words_ref,
          attachment_name, attachment_kind, attachment_url, priority_score, recommended_equipment
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),$10,$11,$12,$13,$14,$15,$16
        )
        RETURNING
          id, title, type, severity, description,
          location_name AS "locationName",
          latitude, longitude, status,
          reporter_role AS "reporterRole",
          created_at AS "createdAt",
          reference_code AS "referenceCode",
          what3words_ref AS "what3wordsRef",
          attachment_name AS "attachmentName",
          attachment_kind AS "attachmentKind",
          attachment_url AS "attachmentUrl",
          priority_score AS "priorityScore",
          recommended_equipment AS "recommendedEquipment"`,
        [
          recordInput.title,
          recordInput.type,
          recordInput.severity,
          recordInput.description,
          recordInput.locationName,
          recordInput.latitude,
          recordInput.longitude,
          'New',
          recordInput.reporterRole,
          recordInput.referenceCode,
          recordInput.what3wordsRef || null,
          recordInput.attachmentName || null,
          recordInput.attachmentKind || null,
          recordInput.attachmentUrl || null,
          priorityScore,
          recommendedEquipment,
        ],
      );

      return res.status(201).json(toPublicIncident(result.rows[0], req));
    }

    const record = {
      id: `inc-${nanoid(10)}`,
      ...recordInput,
      status: 'New',
      createdAt: new Date().toISOString(),
      priorityScore,
      recommendedEquipment,
    };

    const incidents = readLocalIncidents();
    incidents.unshift(record);
    writeLocalIncidents(incidents);

    return res.status(201).json(toPublicIncident(record, req));
  } catch (error) {
    console.error('Failed to create incident', error);
    res.status(500).json({ message: 'Failed to create incident' });
  }
});

app.patch('/api/incidents/:id/status', async (req, res) => {
  try {
    const nextStatus = req.body?.status;
    if (!nextStatus) {
      return res.status(400).json({ message: 'status is required' });
    }

    if (dbEnabled) {
      const result = await pool.query(
        `UPDATE incidents
         SET status = $2, updated_at = NOW()
         WHERE id = $1
         RETURNING
           id, title, type, severity, description,
           location_name AS "locationName",
           latitude, longitude, status,
           reporter_role AS "reporterRole",
           created_at AS "createdAt",
           reference_code AS "referenceCode",
           what3words_ref AS "what3wordsRef",
           attachment_name AS "attachmentName",
           attachment_kind AS "attachmentKind",
           attachment_url AS "attachmentUrl",
           priority_score AS "priorityScore",
           recommended_equipment AS "recommendedEquipment"`,
        [req.params.id, nextStatus],
      );

      if (!result.rowCount) {
        return res.status(404).json({ message: 'Incident not found' });
      }

      return res.json(toPublicIncident(result.rows[0], req));
    }

    const incidents = readLocalIncidents();
    const index = incidents.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    incidents[index].status = nextStatus;
    writeLocalIncidents(incidents);
    return res.json(toPublicIncident(incidents[index], req));
  } catch (error) {
    console.error('Failed to update incident status', error);
    res.status(500).json({ message: 'Failed to update incident status' });
  }
});

app.listen(PORT, () => {
  console.log(`StormOps backend running on http://localhost:${PORT}`);
  console.log(`Storage mode: ${dbEnabled ? 'PostgreSQL' : 'Local JSON'}`);
  console.log(`Uploads mode: ${blobEnabled ? 'Azure Blob Storage' : 'Local disk'}`);
});
