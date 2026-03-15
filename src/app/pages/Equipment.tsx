import { ChangeEvent, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, CheckCircle, Image as ImageIcon, Sparkles, Upload, Wrench, Video } from 'lucide-react';
import { Button } from '../components/ui/button';
import AppMenuBar from '../components/layout/AppMenuBar';

const damageProfiles = {
  'Blocked Road': {
    summary: 'Roadway obstructed with tree or mixed debris',
    equipment: ['Chainsaw crew', 'Front-end loader', 'Dump truck'],
    dispatch: 'Road clearance team',
  },
  'Bridge Damage': {
    summary: 'Bridge or culvert may be unsafe for traffic',
    equipment: ['Structural inspection team', 'Barrier crew', 'Portable bridge / support kit'],
    dispatch: 'Bridge assessment unit',
  },
  Flooding: {
    summary: 'Standing or moving water affecting passability',
    equipment: ['High-clearance vehicle', 'Portable pumps', 'Traffic control barriers'],
    dispatch: 'Flood response crew',
  },
  Landslide: {
    summary: 'Slope failure and heavy earth movement',
    equipment: ['Excavator', 'Bulldozer', 'Geotechnical team'],
    dispatch: 'Heavy equipment crew',
  },
  'Utility Damage': {
    summary: 'Poles, wires, or utilities blocking access',
    equipment: ['Bucket truck', 'Utility repair team', 'Safety barriers'],
    dispatch: 'Utility coordination team',
  },
} as const;

type DamageType = keyof typeof damageProfiles;
type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

function inferDamageType(fileName: string): DamageType | null {
  const value = fileName.toLowerCase();
  if (value.includes('bridge')) return 'Bridge Damage';
  if (value.includes('flood')) return 'Flooding';
  if (value.includes('slide') || value.includes('land')) return 'Landslide';
  if (value.includes('wire') || value.includes('pole') || value.includes('utility')) return 'Utility Damage';
  if (value.includes('road') || value.includes('tree') || value.includes('debris')) return 'Blocked Road';
  return null;
}

export default function Equipment() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<DamageType>('Blocked Road');
  const [severity, setSeverity] = useState<Severity>('High');
  const [analysisStarted, setAnalysisStarted] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setFile(nextFile);
    setPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : null);
    const inferred = nextFile ? inferDamageType(nextFile.name) : null;
    if (inferred) setSelectedType(inferred);
    setAnalysisStarted(false);
  }

  const result = useMemo(() => {
    const profile = damageProfiles[selectedType];
    const severityScore = { Low: 3.2, Medium: 5.6, High: 7.8, Critical: 9.3 }[severity];
    const eta = { Low: '1-2 hrs', Medium: '2-4 hrs', High: '4-6 hrs', Critical: '6+ hrs' }[severity];
    return {
      type: selectedType,
      summary: profile.summary,
      equipment: profile.equipment,
      dispatch: profile.dispatch,
      severityScore,
      eta,
      note: file
        ? `Assessment assisted by uploaded media: ${file.name}`
        : 'No media uploaded yet. Recommendation is based on selected damage type and severity.',
    };
  }, [file, selectedType, severity]);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Equipment AI</h1>
            <p className="text-slate-400 mt-1">
              Image-based plus rule-based recommendations for the right clearance and response equipment.
            </p>
          </div>
          <Link to="/dashboard">
            <Button variant="outline" className="border-slate-700 text-slate-200">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to dashboard
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <AppMenuBar />
          <div className="text-sm text-slate-400">Upload real field media, confirm damage type, then run the stable recommendation workflow.</div>
        </div>

        <div className="grid xl:grid-cols-5 gap-6">
          <div className="xl:col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Upload real field media</h2>
              <p className="text-sm text-slate-400 mt-1">Use an actual field photo or short video. The app combines filename hints, selected damage type, and severity rules.</p>
            </div>

            <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-700 bg-slate-800/60 px-4 py-6 text-center hover:border-cyan-500 hover:bg-slate-800">
              <Upload className="w-6 h-6 text-cyan-400" />
              <span className="text-sm text-slate-300">Click to choose an image or video</span>
              <span className="text-xs text-slate-500">Accepted: JPG, PNG, WEBP, MP4, MOV, WEBM</span>
              <input type="file" accept="image/*,video/*" className="hidden" onChange={handleFileChange} />
            </label>

            {previewUrl ? (
              file?.type.startsWith('video/') ? (
                <video src={previewUrl} controls className="h-60 w-full rounded-xl border border-slate-700 bg-black object-cover" />
              ) : (
                <img src={previewUrl} alt="Damage preview" className="h-60 w-full rounded-xl object-cover border border-slate-700" />
              )
            ) : (
              <div className="h-60 rounded-xl border border-slate-800 bg-slate-800/70 flex items-center justify-center text-slate-500">
                <div className="text-center">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                  <div>No media selected yet</div>
                </div>
              </div>
            )}

            {file && (
              <div className="rounded-lg border border-slate-800 bg-slate-800/70 p-3 text-sm text-slate-300 flex items-center gap-2">
                {file.type.startsWith('video/') ? <Video className="w-4 h-4 text-cyan-300" /> : <ImageIcon className="w-4 h-4 text-cyan-300" />}
                {file.name}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Damage category</label>
                <select value={selectedType} onChange={(e) => setSelectedType(e.target.value as DamageType)} className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-white">
                  {Object.keys(damageProfiles).map((key) => <option key={key} value={key}>{key}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">Severity</label>
                <select value={severity} onChange={(e) => setSeverity(e.target.value as Severity)} className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-white">
                  {['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
            </div>

            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white" onClick={() => setAnalysisStarted(true)}>
              <Sparkles className="w-4 h-4 mr-2" /> Analyze media and recommend equipment
            </Button>
          </div>

          <div className="xl:col-span-3 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-purple-600/20 to-slate-900 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-lg bg-purple-600/20 flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-purple-300" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">AI-assisted recommendation</h2>
                  <p className="text-sm text-slate-300">Stable demo approach: real upload + category selection + rules-based dispatch guidance.</p>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-4">
                  <div className="text-xs text-slate-400 mb-1">Detected / selected type</div>
                  <div className="text-lg font-semibold">{result.type}</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-4">
                  <div className="text-xs text-slate-400 mb-1">Severity score</div>
                  <div className="text-lg font-semibold text-red-300">{result.severityScore} / 10</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-4">
                  <div className="text-xs text-slate-400 mb-1">Suggested dispatch</div>
                  <div className="text-lg font-semibold">{result.dispatch}</div>
                </div>
                <div className="rounded-lg bg-slate-900/70 border border-slate-800 p-4">
                  <div className="text-xs text-slate-400 mb-1">Estimated clearance window</div>
                  <div className="text-lg font-semibold">{result.eta}</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center gap-2 mb-4 text-green-400">
                <CheckCircle className="w-5 h-5" />
                <h3 className="text-lg font-semibold text-white">Recommended equipment</h3>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {result.equipment.map((item) => (
                  <div key={item} className="rounded-lg border border-slate-800 bg-slate-800/70 p-4">
                    <div className="font-medium text-white">{item}</div>
                    <div className="mt-2 text-sm text-slate-400">Match the selected damage profile and severity before dispatch.</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-slate-800 bg-slate-800/70 p-4 text-sm text-slate-300">
                <div className="font-medium text-cyan-300 mb-2">Assessment note</div>
                <div>{result.note}</div>
                {!analysisStarted && <div className="mt-2 text-slate-400">Choose media and click analyze to complete the workflow.</div>}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-300">
              <div className="font-medium text-cyan-300 mb-2">How this stays stable for demo day</div>
              <ul className="space-y-2 list-disc pl-5 text-slate-400">
                <li>Uses a real image or video upload with preview.</li>
                <li>Infers damage type from filename hints when available.</li>
                <li>Combines user-confirmed category and severity to make a repeatable recommendation.</li>
                <li>Avoids brittle AI model dependencies that could fail during the demo.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
