import { useMemo } from 'react';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMapEvents,
} from 'react-leaflet';
import type { LatLngExpression } from 'leaflet';
import { IncidentRecord } from '../../lib/store';
import { getGoogleMapsPinUrl, getWhat3WordsUrl } from '../../lib/locationTools';

type Props = {
  incidents?: IncidentRecord[];
  onMapClick?: (coords: [number, number]) => void;
  selectedPoint?: [number, number] | null;
  startPoint?: [number, number] | null;
  endPoint?: [number, number] | null;
  routePoints?: [number, number][];
  center?: [number, number];
  zoom?: number;
};

function severityColor(severity: IncidentRecord['severity']) {
  switch (severity) {
    case 'Critical':
      return '#ef4444';
    case 'High':
      return '#f97316';
    case 'Medium':
      return '#facc15';
    default:
      return '#22c55e';
  }
}

function ClickHandler({ onMapClick }: { onMapClick?: (coords: [number, number]) => void }) {
  useMapEvents({
    click(event) {
      if (onMapClick) {
        onMapClick([event.latlng.lat, event.latlng.lng]);
      }
    },
  });
  return null;
}

function PointMarker({ point, label, color }: { point: [number, number]; label: string; color: string }) {
  return (
    <CircleMarker
      center={point as LatLngExpression}
      radius={10}
      pathOptions={{ color, fillColor: color, fillOpacity: 0.95, weight: 3 }}
    >
      <Popup>{label}</Popup>
    </CircleMarker>
  );
}

export default function IncidentMap({
  incidents = [],
  onMapClick,
  selectedPoint,
  startPoint,
  endPoint,
  routePoints = [],
  center = [18.1096, -77.2975],
  zoom = 8,
}: Props) {
  const path = useMemo(() => routePoints.map((point) => point as LatLngExpression), [routePoints]);

  return (
    <MapContainer
      center={center as LatLngExpression}
      zoom={zoom}
      scrollWheelZoom
      className="h-[420px] w-full rounded-xl border border-slate-800"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <ClickHandler onMapClick={onMapClick} />

      {incidents.map((incident) => (
        <CircleMarker
          key={incident.id}
          center={[incident.latitude, incident.longitude] as LatLngExpression}
          radius={9}
          pathOptions={{
            color: severityColor(incident.severity),
            fillColor: severityColor(incident.severity),
            fillOpacity: 0.9,
            weight: 2,
          }}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <div className="font-semibold">{incident.title}</div>
              <div>{incident.type}</div>
              <div>{incident.locationName}</div>
              <div>Severity: {incident.severity}</div>
              {incident.referenceCode && <div>Ref code: {incident.referenceCode}</div>}
              <a
                className="text-cyan-600 underline"
                href={getGoogleMapsPinUrl(incident.latitude, incident.longitude)}
                target="_blank"
                rel="noreferrer"
              >
                Open pin in Google Maps
              </a>
              {incident.what3wordsRef && (
                <a className="block text-cyan-600 underline" href={getWhat3WordsUrl(incident.what3wordsRef)} target="_blank" rel="noreferrer">
                  what3words ref: {incident.what3wordsRef}
                </a>
              )}
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {selectedPoint && <PointMarker point={selectedPoint} label="Selected incident location" color="#22d3ee" />}
      {startPoint && <PointMarker point={startPoint} label="Route start" color="#38bdf8" />}
      {endPoint && <PointMarker point={endPoint} label="Route destination" color="#a855f7" />}
      {path.length > 1 && <Polyline positions={path} pathOptions={{ color: '#22d3ee', weight: 5 }} />}
    </MapContainer>
  );
}
