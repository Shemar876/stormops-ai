import { apiRequest } from './api';
import {
  getGoogleMapsPinUrl,
  getPreciseReference,
  isValidWhat3WordsReference,
  normalizeWhat3WordsReference,
} from './locationTools';

export const API_BASE_URL = "https://stormops-backend.onrender.com";

export type IncidentType =
  | 'Blocked Road'
  | 'Bridge Damage'
  | 'Flooding'
  | 'Landslide'
  | 'SOS'
  | 'Crop Damage'
  | 'Utility Damage';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface IncidentRecord {
  id: string;
  title: string;
  type: IncidentType;
  severity: SeverityLevel;
  description: string;
  locationName: string;
  latitude: number;
  longitude: number;
  status: 'New' | 'Verified' | 'Dispatched' | 'Resolved';
  reporterRole: string;
  createdAt: string;
  attachmentName?: string;
  attachmentKind?: 'image' | 'video';
  attachmentUrl?: string;
  referenceCode?: string;
  what3wordsRef?: string;
}

export type AddIncidentInput =
  Omit<IncidentRecord, 'id' | 'createdAt' | 'status' | 'referenceCode' | 'attachmentUrl'> & {
    attachmentFile?: File | null;
  };

const STORAGE_KEY = 'stormops-incidents-v4';

const demoIncidents: IncidentRecord[] = [
  {
    id: 'inc-1',
    title: 'Bog Walk Gorge blocked by fallen trees',
    type: 'Blocked Road',
    severity: 'High',
    description:
      'Two lanes blocked by uprooted trees and utility debris. 4x4 access only.',
    locationName: 'Bog Walk Gorge, St. Catherine',
    latitude: 18.102,
    longitude: -77.004,
    status: 'Dispatched',
    reporterRole: 'Responder',
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
  {
    id: 'inc-2',
    title: 'Bridge integrity concern after flood surge',
    type: 'Bridge Damage',
    severity: 'Critical',
    description:
      'Bridge deck appears undermined. Heavy vehicles should avoid crossing.',
    locationName: 'Yallahs River crossing, St. Thomas',
    latitude: 17.874,
    longitude: -76.563,
    status: 'Verified',
    reporterRole: 'Citizen',
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
].map((incident) => ({
  ...incident,
  referenceCode: getPreciseReference(
    incident.latitude,
    incident.longitude
  ),
  what3wordsRef:
    incident.what3wordsRef &&
    isValidWhat3WordsReference(incident.what3wordsRef)
      ? normalizeWhat3WordsReference(incident.what3wordsRef)
      : undefined,
}));

function normalizeRecord(incident: IncidentRecord): IncidentRecord {
  return {
    ...incident,
    referenceCode:
      incident.referenceCode ||
      getPreciseReference(incident.latitude, incident.longitude),
    what3wordsRef:
      incident.what3wordsRef &&
      isValidWhat3WordsReference(incident.what3wordsRef)
        ? normalizeWhat3WordsReference(incident.what3wordsRef)
        : undefined,
  };
}

function loadFromStorage(): IncidentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoIncidents));
      return demoIncidents;
    }

    const parsed = JSON.parse(raw) as IncidentRecord[];

    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoIncidents));
      return demoIncidents;
    }

    return parsed.map(normalizeRecord);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoIncidents));
    return demoIncidents;
  }
}

function saveToStorage(data: IncidentRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event('stormops:incidents-updated'));
}

export function getIncidents(): IncidentRecord[] {
  return loadFromStorage().sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  );
}

export async function syncIncidentsFromBackend() {
  try {
    const data = await apiRequest(`${API_BASE_URL}/incidents`);

    if (Array.isArray(data) && data.length > 0) {
      saveToStorage(data.map((item) => normalizeRecord(item)));
      return getIncidents();
    }
  } catch {
    // fallback to demo incidents
  }

  return getIncidents();
}

export async function addIncident(input: AddIncidentInput) {
  const attachmentKind = input.attachmentFile
    ? input.attachmentFile.type.startsWith('video/')
      ? 'video'
      : 'image'
    : input.attachmentKind;

  try {
    const formData = new FormData();

    formData.append('title', input.title);
    formData.append('type', input.type);
    formData.append('severity', input.severity);
    formData.append('description', input.description);
    formData.append('locationName', input.locationName);
    formData.append('latitude', String(input.latitude));
    formData.append('longitude', String(input.longitude));
    formData.append('reporterRole', input.reporterRole);

    if (input.what3wordsRef)
      formData.append('what3wordsRef', input.what3wordsRef);

    if (input.attachmentFile)
      formData.append('attachment', input.attachmentFile);

    const record = normalizeRecord(
      await apiRequest(`${API_BASE_URL}/incidents`, {
        method: 'POST',
        body: formData,
      })
    );

    const incidents = [
      record,
      ...loadFromStorage().filter((item) => item.id !== record.id),
    ];

    saveToStorage(incidents);

    return record;
  } catch {
    const incidents = loadFromStorage();

    const record: IncidentRecord = normalizeRecord({
      ...input,
      attachmentName:
        input.attachmentFile?.name || input.attachmentName,
      attachmentKind,
      id: `inc-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'New',
      referenceCode: getPreciseReference(
        input.latitude,
        input.longitude
      ),
    });

    incidents.unshift(record);

    saveToStorage(incidents);

    return record;
  }
}

export function getIncidentById(id: string) {
  return getIncidents().find((i) => i.id === id) ?? null;
}