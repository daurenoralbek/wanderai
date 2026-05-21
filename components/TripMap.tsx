'use client';

import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import type { Itinerary } from '@/lib/llm';

type MapPoint = {
  id: string;
  slot: 'morning' | 'afternoon' | 'evening';
  dayIndex: number;
  activity: string;
  name?: string;
  lat: number;
  lng: number;
};

function buildPoints(
  itinerary: Partial<Itinerary> | null,
  activeDay: number | 'all'
): MapPoint[] {
  if (!itinerary?.days) return [];
  const points: MapPoint[] = [];
  itinerary.days.forEach((day, idx) => {
    if (activeDay !== 'all' && idx + 1 !== activeDay) return;
    (['morning', 'afternoon', 'evening'] as const).forEach((slot) => {
      const s = (day as any)?.[slot];
      const loc = s?.location;
      if (
        loc &&
        typeof loc.lat === 'number' &&
        typeof loc.lng === 'number' &&
        Number.isFinite(loc.lat) &&
        Number.isFinite(loc.lng) &&
        Math.abs(loc.lat) <= 90 &&
        Math.abs(loc.lng) <= 180
      ) {
        points.push({
          id: `${idx}-${slot}`,
          slot,
          dayIndex: idx,
          activity: s.activity || '',
          name: loc.name,
          lat: loc.lat,
          lng: loc.lng,
        });
      }
    });
  });
  return points;
}

function pinIcon(slot: 'morning' | 'afternoon' | 'evening', dayNumber: number) {
  const color =
    slot === 'morning' ? '#F59E0B' : slot === 'afternoon' ? '#F97316' : '#6366F1';
  const html = `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;">
      <div style="
        width:36px;height:36px;border-radius:50% 50% 50% 0;
        background:${color};transform:rotate(-45deg);
        box-shadow:0 4px 12px rgba(0,0,0,0.25);
        border:3px solid white;
        display:flex;align-items:center;justify-content:center;">
        <span style="transform:rotate(45deg);color:white;font-weight:700;font-size:12px;">${dayNumber}</span>
      </div>
    </div>`;
  return L.divIcon({
    className: 'wanderai-pin',
    html,
    iconSize: [36, 42],
    iconAnchor: [18, 38],
    popupAnchor: [0, -34],
  });
}

function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 13, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: true });
  }, [map, points]);
  return null;
}

export default function TripMap({
  itinerary,
  activeDay,
  slotLabels,
}: {
  itinerary: Partial<Itinerary> | null;
  activeDay: number | 'all';
  slotLabels: { morning: string; afternoon: string; evening: string };
}) {
  const points = useMemo(
    () => buildPoints(itinerary, activeDay),
    [itinerary, activeDay]
  );

  const center = useMemo<[number, number]>(() => {
    if (points.length > 0) return [points[0].lat, points[0].lng];
    return [20, 0];
  }, [points]);

  const mapRef = useRef<L.Map | null>(null);

  if (points.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center shadow-sm flex items-center justify-center min-h-[280px]">
        <div className="max-w-xs">
          <div className="text-4xl mb-3">🗺️</div>
          <p className="text-sm text-slate-500">
            Map will appear here once your itinerary has venue coordinates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-white">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="h-[420px] lg:h-[520px] w-full"
        ref={(instance) => {
          if (instance) mapRef.current = instance;
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {points.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={pinIcon(p.slot, p.dayIndex + 1)}
          >
            <Popup>
              <div className="text-sm">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                  Day {p.dayIndex + 1} · {slotLabels[p.slot]}
                </div>
                <div className="font-semibold text-navy mt-0.5">
                  {p.activity}
                </div>
                {p.name && p.name !== p.activity && (
                  <div className="text-xs text-slate-500 mt-0.5">{p.name}</div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
