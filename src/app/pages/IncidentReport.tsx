import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AlertTriangle, ArrowLeft, Camera, LocateFixed, Upload } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import AppMenuBar from '../components/layout/AppMenuBar';
import { addIncident, getIncidents, IncidentType, SeverityLevel, syncIncidentsFromBackend } from '../lib/store';
import { getWhat3WordsUrl, isValidWhat3WordsReference, normalizeWhat3WordsReference } from '../lib/locationTools';

const incidentTypes: IncidentType[] = [
  'Blocked Road',
  'Bridge Damage',
  'Flooding',
  'Landslide',
  'SOS',
  'Crop Damage',
  'Utility Damage',
];

const severities: SeverityLevel[] = ['Low', 'Medium', 'High', 'Critical'];

export default function IncidentReport() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [type, setType] = useState<IncidentType>('Blocked Road');
  const [severity, setSeverity] = useState<SeverityLevel>('Medium');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [parish, setParish] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [reporterRole, setReporterRole] = useState('Citizen');

  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);

  const [what3wordsRef, setWhat3wordsRef] = useState('');
  const [what3wordsError, setWhat3wordsError] = useState('');

  const incidents = useMemo(() => getIncidents(), []);
  const normalizedWhat3WordsRef = normalizeWhat3WordsReference(what3wordsRef);

  useEffect(() => {
    syncIncidentsFromBackend();
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setAttachment(file);

    if (!file) {
      setAttachmentPreview(null);
      return;
    }

    setAttachmentPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (what3wordsRef && !isValidWhat3WordsReference(what3wordsRef)) {
      setWhat3wordsError('Enter a valid what3words reference like dragon.supper.chose.');
      return;
    }

    await addIncident({
      title,
      type,
      severity,
      description,
      locationName: `${parish} - ${locationName}`,
      latitude: latitude ? Number(latitude) : 18.1096,
      longitude: longitude ? Number(longitude) : -77.2975,
      reporterRole,
      attachmentName: attachment?.name,
      attachmentKind: attachment ? (attachment.type.startsWith('video/') ? 'video' : 'image') : undefined,
      attachmentFile: attachment,
      what3wordsRef: normalizedWhat3WordsRef || undefined,
    });

    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Report Incident</h1>
            <p className="text-slate-400 mt-1">
              Submit disaster reports with location details and evidence.
            </p>
          </div>

          <Link to="/dashboard">
            <Button variant="outline" className="border-slate-700 text-slate-200">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to dashboard
            </Button>
          </Link>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <AppMenuBar />
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-5">

          <div className="rounded-lg border border-amber-600/30 bg-amber-600/10 p-3 text-sm">
            <div className="flex items-center gap-2 text-amber-400 font-medium">
              <AlertTriangle className="w-4 h-4" />
              Stable reporting workflow
            </div>
            <div className="text-slate-300 mt-1">
              Provide location details manually with optional coordinates and what3words reference.
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-300">Incident Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Bridge washed out near ferry road"
              className="bg-slate-800 border-slate-700 text-white"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">

            <div>
              <label className="text-sm text-slate-300">Incident Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as IncidentType)}
                className="w-full bg-slate-800 border border-slate-700 px-3 py-2 text-white rounded-md"
              >
                {incidentTypes.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-slate-300">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="w-full bg-slate-800 border border-slate-700 px-3 py-2 text-white rounded-md"
              >
                {severities.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="grid md:grid-cols-2 gap-4">

            <Input
              placeholder="Parish"
              value={parish}
              onChange={(e) => setParish(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />

            <Input
              placeholder="Community / Road / Landmark"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
              required
            />

          </div>

          <div className="grid md:grid-cols-2 gap-4">

            <Input
              placeholder="Latitude (optional)"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />

            <Input
              placeholder="Longitude (optional)"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />

          </div>

          <div>
            <label className="text-sm text-slate-300">What3Words (optional)</label>

            <div className="flex gap-2">

              <Input
                value={what3wordsRef}
                onChange={(e) => {
                  setWhat3wordsRef(e.target.value);
                  setWhat3wordsError('');
                }}
                placeholder="dragon.supper.chose"
                className="bg-slate-800 border-slate-700 text-white"
              />

              <a
                href={getWhat3WordsUrl(what3wordsRef || 'dragon.supper.chose')}
                target="_blank"
                rel="noreferrer"
              >
                <Button type="button" variant="outline" className="border-slate-700 text-slate-200">
                  <LocateFixed className="w-4 h-4 mr-2" />
                  Open
                </Button>
              </a>

            </div>

            {what3wordsError && (
              <div className="text-xs text-red-400 mt-1">
                {what3wordsError}
              </div>
            )}
          </div>

          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the situation..."
            className="min-h-28 bg-slate-800 border-slate-700 text-white"
          />

          <div className="space-y-3">

            <label className="text-sm text-slate-300">
              Upload Photo / Video
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-800/60 px-4 py-6 text-center hover:border-cyan-500">

              <Upload className="w-6 h-6 text-cyan-400 mb-2" />

              <div className="text-sm text-slate-300">
                Click to upload evidence
              </div>

              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={handleFileChange}
              />

            </label>

            {attachmentPreview && (
              <img
                src={attachmentPreview}
                className="h-64 w-full rounded-xl border border-slate-700 object-cover"
              />
            )}

            {attachment && (
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <Camera className="w-4 h-4" />
                {attachment.name}
              </div>
            )}

          </div>

          <Button
            type="submit"
            className="bg-cyan-600 hover:bg-cyan-700 text-white w-full"
          >
            Submit Incident
          </Button>

        </form>
      </div>
    </div>
  );
}