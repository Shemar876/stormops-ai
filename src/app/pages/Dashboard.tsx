import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  Bell,
  Camera,
  LayoutDashboard,
  MapPin,
  Search,
  Shield,
  Truck,
  Wrench,
  Route,
  Waves,
  Milestone,
  Siren,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import IncidentMap from '../components/maps/IncidentMap';
import AppMenuBar from '../components/layout/AppMenuBar';
import { formatRelativeTime, getGoogleMapsIncidentUrl, getIncidents, getMetrics, priorityScore, syncIncidentsFromBackend } from '../lib/store';
import { getWhat3WordsUrl } from '../lib/locationTools';

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [incidents, setIncidents] = useState(getIncidents());

  useEffect(() => {
    syncIncidentsFromBackend().then((items) => setIncidents(items));
    const handleRefresh = () => setIncidents(getIncidents());
    window.addEventListener('stormops:incidents-updated', handleRefresh);
    window.addEventListener('storage', handleRefresh);
    return () => {
      window.removeEventListener('stormops:incidents-updated', handleRefresh);
      window.removeEventListener('storage', handleRefresh);
    };
  }, []);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return incidents;
    return incidents.filter((incident) =>
      [incident.title, incident.type, incident.locationName, incident.description]
        .join(' ')
        .toLowerCase()
        .includes(text),
    );
  }, [incidents, query]);

  const metrics = getMetrics();

  const cards = [
    {
      label: 'Active incidents',
      value: metrics.total,
      helper: 'Live reports across the island',
      icon: AlertTriangle,
      tone: 'from-red-600/20 to-red-600/5 border-red-600/30 text-red-400',
    },
    {
      label: 'Blocked roads',
      value: metrics.blockedRoads,
      helper: 'Routes requiring clearance',
      icon: Route,
      tone: 'from-amber-600/20 to-amber-600/5 border-amber-600/30 text-amber-400',
    },
    {
      label: 'Bridge damage',
      value: metrics.bridgeDamage,
      helper: 'Unsafe or restricted crossings',
      icon: Milestone,
      tone: 'from-orange-600/20 to-orange-600/5 border-orange-600/30 text-orange-400',
    },
    {
      label: 'Critical / SOS',
      value: metrics.critical + metrics.sos,
      helper: 'Highest-priority response queue',
      icon: Siren,
      tone: 'from-cyan-600/20 to-cyan-600/5 border-cyan-600/30 text-cyan-400',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex text-white">
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">StormOps AI Jamaica</div>
              <div className="text-xs text-cyan-400">Disaster command center</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2.5 bg-cyan-600/10 text-cyan-400 rounded-lg border border-cyan-600/30">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link to="/dashboard/report" className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:bg-slate-800 rounded-lg">
            <Camera className="w-5 h-5" />
            <span className="font-medium">Report Incident</span>
          </Link>
          <Link to="/dashboard/logistics" className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:bg-slate-800 rounded-lg">
            <Truck className="w-5 h-5" />
            <span className="font-medium">Route Planner</span>
          </Link>
          <Link to="/dashboard/equipment" className="flex items-center gap-3 px-3 py-2.5 text-slate-300 hover:bg-slate-800 rounded-lg">
            <Wrench className="w-5 h-5" />
            <span className="font-medium">Equipment AI</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="rounded-lg border border-green-600/30 bg-green-600/10 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-green-400">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
              LIVE MAPPING ONLINE
            </div>
            <div className="mt-1 text-xs text-slate-400">
              OpenStreetMap + route planning + incident overlays enabled.
            </div>
          </div>
          <div className="rounded-lg border border-slate-700 bg-slate-800 p-3 text-xs text-slate-400">
            Precision codes give every pin a shareable location reference, even without what3words API access.
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-900 border-b border-slate-800 px-4 md:px-6 py-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-[260px] flex items-center gap-3 flex-1 max-w-xl">
              <Search className="w-5 h-5 text-slate-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search incidents, parishes, bridges, roads..."
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg border border-red-600/30 bg-red-600/10 px-3 py-1.5 text-sm font-medium text-red-400">
                LIVE
              </div>
              <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white">
                <Bell className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AppMenuBar />
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/dashboard/report"><Button className="bg-cyan-600 hover:bg-cyan-700 text-white">New report</Button></Link>
              <Link to="/dashboard/logistics"><Button variant="outline" className="border-slate-700 text-slate-200">Plan route</Button></Link>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6 space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className={`rounded-xl border bg-gradient-to-br p-5 ${card.tone}`}>
                  <div className="flex items-start justify-between mb-4">
                    <Icon className="w-6 h-6" />
                    <span className="text-xs uppercase tracking-wide text-slate-300">Live</span>
                  </div>
                  <div className="text-3xl font-bold text-white mb-1">{card.value}</div>
                  <div className="text-sm text-slate-200">{card.label}</div>
                  <div className="text-xs text-slate-400 mt-2">{card.helper}</div>
                </div>
              );
            })}
          </section>

          <section className="grid md:grid-cols-3 gap-4">
            <Link to="/dashboard/report" className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-cyan-600/50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-cyan-400"><Camera className="w-5 h-5" /> Report new damage</div>
              <p className="text-sm text-slate-400">Click the map, upload a real photo or video, and create a live incident pin.</p>
            </Link>
            <Link to="/dashboard/logistics" className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-cyan-600/50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-green-400"><Truck className="w-5 h-5" /> Open route tools</div>
              <p className="text-sm text-slate-400">See live route lines, blocked corridors, and direct Google Maps handoff.</p>
            </Link>
            <Link to="/dashboard/equipment" className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-cyan-600/50 transition-colors">
              <div className="flex items-center gap-3 mb-2 text-purple-400"><Wrench className="w-5 h-5" /> Equipment AI</div>
              <p className="text-sm text-slate-400">Upload field media and get stable rule-based equipment recommendations.</p>
            </Link>
          </section>

          <section className="grid xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Live incident map</h2>
                  <p className="text-sm text-slate-400">
                    Real incident locations from the report module. Click markers to inspect each situation.
                  </p>
                </div>
                <Link to="/dashboard/logistics">
                  <Button className="bg-cyan-600 hover:bg-cyan-700 text-white">
                    Open route planner
                  </Button>
                </Link>
              </div>
              <IncidentMap incidents={filtered} />
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="text-lg font-semibold mb-3">Operational focus</h2>
                <div className="space-y-3 text-sm text-slate-300">
                  <div className="rounded-lg bg-slate-800 p-3">
                    <div className="flex items-center gap-2 text-cyan-400 font-medium"><MapPin className="w-4 h-4" /> Route-first decision support</div>
                    <div className="mt-1 text-slate-400">Use route tools, precision codes, and Google Maps handoff to keep teams moving.</div>
                  </div>
                  <div className="rounded-lg bg-slate-800 p-3">
                    <div className="flex items-center gap-2 text-amber-400 font-medium"><Waves className="w-4 h-4" /> Stable upload workflow</div>
                    <div className="mt-1 text-slate-400">Incident reports support real photo or video upload with preview before submission.</div>
                  </div>
                  <div className="rounded-lg bg-slate-800 p-3">
                    <div className="flex items-center gap-2 text-green-400 font-medium"><Wrench className="w-4 h-4" /> AI-assisted recommendations</div>
                    <div className="mt-1 text-slate-400">Equipment AI combines uploaded media, damage type, and severity to recommend what to dispatch.</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <h2 className="text-lg font-semibold mb-4">Priority feed</h2>
                <div className="space-y-3 max-h-[420px] overflow-auto pr-1">
                  {filtered
                    .slice()
                    .sort((a, b) => priorityScore(b) - priorityScore(a))
                    .map((incident) => (
                      <div key={incident.id} className="rounded-lg border border-slate-800 bg-slate-800/80 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium text-white">{incident.title}</div>
                            <div className="text-sm text-slate-400">{incident.locationName}</div>
                          </div>
                          <span className="rounded-full bg-slate-700 px-2 py-1 text-xs text-slate-200">{incident.severity}</span>
                        </div>
                        <div className="mt-2 text-sm text-slate-300">{incident.type}</div>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          {incident.referenceCode && (
                            <button
                              type="button"
                              onClick={() => navigator.clipboard?.writeText(incident.referenceCode ?? '')}
                              className="inline-flex items-center gap-1 rounded-md bg-slate-700 px-2 py-1 text-slate-200 hover:bg-slate-600"
                            >
                              <Copy className="h-3 w-3" /> {incident.referenceCode}
                            </button>
                          )}
                          <a className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200" href={getGoogleMapsIncidentUrl(incident)} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3 w-3" /> Maps pin
                          </a>
                          {incident.what3wordsRef && (
                            <a className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200" href={getWhat3WordsUrl(incident.what3wordsRef)} target="_blank" rel="noreferrer">
                              <ExternalLink className="h-3 w-3" /> w3w ref
                            </a>
                          )}
                        </div>
                        <div className="mt-2 text-xs text-slate-500">{formatRelativeTime(incident.createdAt)}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
