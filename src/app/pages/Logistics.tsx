import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ExternalLink, LocateFixed, MapPinned, Route, Truck } from 'lucide-react';
import { Button } from '../components/ui/button';
import IncidentMap from '../components/maps/IncidentMap';
import AppMenuBar from '../components/layout/AppMenuBar';
import { getGoogleMapsDirectionsUrl, getIncidents, IncidentRecord, priorityScore, syncIncidentsFromBackend } from '../lib/store';
import { getGoogleMapsPinUrl, getPreciseReference, getWhat3WordsUrl, isValidWhat3WordsReference, normalizeWhat3WordsReference } from '../lib/locationTools';

const JAMAICA_CENTER: [number, number] = [18.1096, -77.2975];
const HQ_START: [number, number] = [17.997, -76.7936];

function haversineKm(a: [number, number], b: [number, number]) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);

  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return earthRadiusKm * c;
}

export default function Logistics() {
  const [allIncidents, setAllIncidents] = useState(getIncidents());
  const blockedIncidents = useMemo(
    () =>
      allIncidents
        .filter((incident) => ['Blocked Road', 'Bridge Damage', 'Landslide', 'Flooding', 'SOS'].includes(incident.type))
        .sort((a, b) => priorityScore(b) - priorityScore(a)),
    [allIncidents],
  );

  const defaultDestination = blockedIncidents[0]
    ? ([blockedIncidents[0].latitude, blockedIncidents[0].longitude] as [number, number])
    : null;

  const [startPoint, setStartPoint] = useState<[number, number] | null>(HQ_START);
  const [endPoint, setEndPoint] = useState<[number, number] | null>(defaultDestination);
  const [selectionMode, setSelectionMode] = useState<'start' | 'end'>('end');
  const [routePoints, setRoutePoints] = useState<[number, number][]>([]);
  const [routeSummary, setRouteSummary] = useState<{ distanceKm: number; durationMin: number } | null>(null);
  const [routeError, setRouteError] = useState('');
  const [selectedIncidentId, setSelectedIncidentId] = useState(blockedIncidents[0]?.id ?? '');
  const [manualWhat3WordsRef, setManualWhat3WordsRef] = useState('');

  useEffect(() => {
    syncIncidentsFromBackend().then((items) => setAllIncidents(items));
    const refresh = () => setAllIncidents(getIncidents());
    window.addEventListener('stormops:incidents-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('stormops:incidents-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    if (!selectedIncidentId) return;
    const incident = blockedIncidents.find((item) => item.id === selectedIncidentId);
    if (!incident) return;
    setEndPoint([incident.latitude, incident.longitude]);
    setManualWhat3WordsRef(incident.what3wordsRef ?? '');
  }, [selectedIncidentId, blockedIncidents]);

  useEffect(() => {
    async function loadRoute() {
      if (!startPoint || !endPoint) {
        setRoutePoints([]);
        setRouteSummary(null);
        setRouteError('');
        return;
      }
      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${startPoint[1]},${startPoint[0]};${endPoint[1]},${endPoint[0]}?overview=full&alternatives=true&geometries=geojson`,
        );
        const data = await response.json();
        const route = data?.routes?.[0];
        if (!route) throw new Error('No route available');
        setRoutePoints(route.geometry.coordinates.map((point: [number, number]) => [point[1], point[0]]));
        setRouteSummary({
          distanceKm: route.distance / 1000,
          durationMin: route.duration / 60,
        });
        setRouteError('');
      } catch {
        setRoutePoints([]);
        setRouteSummary(null);
        setRouteError('Unable to retrieve a live route right now. Use the Google Maps handoff or map markers as a fallback.');
      }
    }

    loadRoute();
  }, [startPoint, endPoint]);

  const impactedAlongRoute = useMemo(() => {
    if (!routePoints.length) return [] as IncidentRecord[];
    return blockedIncidents.filter((incident) =>
      routePoints.some((point) => haversineKm(point, [incident.latitude, incident.longitude]) <= 2),
    );
  }, [blockedIncidents, routePoints]);

  function handleMapClick(coords: [number, number]) {
    if (selectionMode === 'start') setStartPoint(coords);
    else {
      setEndPoint(coords);
      setSelectedIncidentId('');
    }
  }

  const directionsUrl = getGoogleMapsDirectionsUrl(startPoint, endPoint);
  const destinationRefCode = endPoint ? getPreciseReference(endPoint[0], endPoint[1]) : '';
  const selectedIncident = blockedIncidents.find((item) => item.id === selectedIncidentId) ?? null;
  const normalizedManualRef = normalizeWhat3WordsReference(manualWhat3WordsRef);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Route planner</h1>
            <p className="text-slate-400 mt-1">
              Live road map, route line visualization, blocked-road overlays, and direct Google Maps handoff.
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
          <div className="text-sm text-slate-400">Pick a destination from reported incidents or click the map to set start and end points.</div>
        </div>

        <div className="grid xl:grid-cols-5 gap-6">
          <div className="xl:col-span-3 rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Live route visualization</h2>
                <p className="text-sm text-slate-400">Click the map to choose a start point or destination. The blue line is the current route.</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant={selectionMode === 'start' ? 'default' : 'outline'} className={selectionMode === 'start' ? 'bg-cyan-600 text-white' : 'border-slate-700 text-slate-200'} onClick={() => setSelectionMode('start')}>
                  Select start
                </Button>
                <Button type="button" variant={selectionMode === 'end' ? 'default' : 'outline'} className={selectionMode === 'end' ? 'bg-cyan-600 text-white' : 'border-slate-700 text-slate-200'} onClick={() => setSelectionMode('end')}>
                  Select destination
                </Button>
              </div>
            </div>
            <IncidentMap
              incidents={blockedIncidents}
              center={JAMAICA_CENTER}
              startPoint={startPoint}
              endPoint={endPoint}
              routePoints={routePoints}
              onMapClick={handleMapClick}
            />
          </div>

          <div className="xl:col-span-2 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-lg font-semibold mb-4">Route controls</h2>
              <div className="space-y-3 text-sm text-slate-300">
                <div>
                  <label className="text-sm text-slate-300 mb-2 block">Route to reported incident</label>
                  <select value={selectedIncidentId} onChange={(e) => setSelectedIncidentId(e.target.value)} className="w-full rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-white">
                    <option value="">Choose manually on map</option>
                    {blockedIncidents.map((incident) => (
                      <option key={incident.id} value={incident.id}>
                        {incident.title} — {incident.locationName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-lg bg-slate-800 p-3">
                  <div className="font-medium text-cyan-400">Start point</div>
                  <div className="mt-1">{startPoint ? `${startPoint[0].toFixed(5)}, ${startPoint[1].toFixed(5)}` : 'Click map to choose a start point'}</div>
                </div>
                <div className="rounded-lg bg-slate-800 p-3">
                  <div className="font-medium text-cyan-400">Destination</div>
                  <div className="mt-1">{endPoint ? `${endPoint[0].toFixed(5)}, ${endPoint[1].toFixed(5)}` : 'Click map to choose a destination'}</div>
                  {destinationRefCode && <div className="mt-2 text-xs text-slate-400">Precision code: {destinationRefCode}</div>}
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-800 p-3 space-y-2">
                  <label className="text-sm text-slate-300 block">what3words reference (optional)</label>
                  <input value={manualWhat3WordsRef} onChange={(e) => setManualWhat3WordsRef(e.target.value)} placeholder="Paste a what3words link or 3 words" className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none" />
                  <div className="flex flex-wrap gap-2">
                    <a href={getWhat3WordsUrl(manualWhat3WordsRef || 'dragon.supper.chose')} target="_blank" rel="noreferrer">
                      <Button type="button" variant="outline" className="border-slate-700 text-slate-200">
                        <LocateFixed className="w-4 h-4 mr-2" /> Open what3words
                      </Button>
                    </a>
                    {normalizedManualRef && isValidWhat3WordsReference(normalizedManualRef) && (
                      <div className="rounded-md bg-slate-900 px-3 py-2 text-xs text-cyan-300">Saved ref: {normalizedManualRef}</div>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">Reference only. Routing still works even when what3words conversion is unavailable.</div>
                </div>

                {routeSummary ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-800 p-3">
                      <div className="text-xs text-slate-500">Distance</div>
                      <div className="text-lg font-semibold text-white">{routeSummary.distanceKm.toFixed(1)} km</div>
                    </div>
                    <div className="rounded-lg bg-slate-800 p-3">
                      <div className="text-xs text-slate-500">Estimated drive time</div>
                      <div className="text-lg font-semibold text-white">{Math.round(routeSummary.durationMin)} min</div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg bg-slate-800 p-3 text-slate-400">Select or click both points to draw a route.</div>
                )}

                {routeError && <div className="rounded-lg border border-amber-600/30 bg-amber-600/10 p-3 text-amber-200">{routeError}</div>}

                <div className="flex flex-wrap gap-2">
                  <a href={directionsUrl} target="_blank" rel="noreferrer">
                    <Button className="bg-cyan-600 hover:bg-cyan-700 text-white" disabled={directionsUrl === '#'}>
                      <ExternalLink className="w-4 h-4 mr-2" /> Open in Google Maps
                    </Button>
                  </a>
                  {endPoint && (
                    <a href={getGoogleMapsPinUrl(endPoint[0], endPoint[1])} target="_blank" rel="noreferrer">
                      <Button type="button" variant="outline" className="border-slate-700 text-slate-200">
                        <MapPinned className="w-4 h-4 mr-2" /> Open destination pin
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center gap-2 mb-3 text-green-400 font-medium">
                <Truck className="w-5 h-5" /> Route impact view
              </div>
              {impactedAlongRoute.length > 0 ? (
                <div className="space-y-3">
                  {impactedAlongRoute.map((incident) => (
                    <div key={incident.id} className="rounded-lg border border-slate-800 bg-slate-800 p-3 text-sm">
                      <div className="font-medium text-white">{incident.title}</div>
                      <div className="text-slate-400 mt-1">{incident.locationName}</div>
                      <div className="text-cyan-300 mt-2">Suggested action: review route risk before dispatching through this corridor.</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-800 bg-slate-800 p-4 text-sm text-slate-400">
                  No reported disruptions are currently intersecting the displayed route.
                </div>
              )}
            </div>

            {selectedIncident && (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <div className="flex items-center gap-2 mb-3 text-cyan-300 font-medium"><Route className="w-5 h-5" /> Selected destination summary</div>
                <div className="space-y-2 text-sm text-slate-300">
                  <div className="font-semibold text-white">{selectedIncident.title}</div>
                  <div>{selectedIncident.locationName}</div>
                  <div>Severity: {selectedIncident.severity}</div>
                  {selectedIncident.referenceCode && <div>Precision code: {selectedIncident.referenceCode}</div>}
                  {selectedIncident.what3wordsRef && (
                    <a href={getWhat3WordsUrl(selectedIncident.what3wordsRef)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200">
                      <ExternalLink className="w-3.5 h-3.5" /> what3words reference
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
