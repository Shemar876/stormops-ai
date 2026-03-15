const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
const localUploadDir = path.join(__dirname, 'uploads');
const incidentsFile = path.join(dataDir, 'incidents.json');

function ensureLocalDirs() {
  for (const dir of [dataDir, localUploadDir]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(incidentsFile)) fs.writeFileSync(incidentsFile, '[]', 'utf8');
}

function readLocalIncidents() {
  try {
    const raw = fs.readFileSync(incidentsFile, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeLocalIncidents(records) {
  fs.writeFileSync(incidentsFile, JSON.stringify(records, null, 2), 'utf8');
}

function toPublicUrlFromLocalPath(filename) {
  return filename ? `/uploads/${filename}` : undefined;
}

module.exports = {
  ensureLocalDirs,
  readLocalIncidents,
  writeLocalIncidents,
  localUploadDir,
  toPublicUrlFromLocalPath,
};
