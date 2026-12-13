"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type MapCoords = { lat: number; lng: number };

const DEFAULT_CENTER: [number, number] = [11.748, 79.7714];

const locationIcon = L.divIcon({
  className: "empire-gps-marker",
  html: '<span class="empire-gps-dot" aria-hidden="true"></span>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

type LocationMapProps = {
  position: MapCoords | null;
  focusSignal: number;
};

/** Recentre the map whenever a new position is available. */
function MapFocus({ position, focusSignal }: LocationMapProps) {
  const map = useMap();

  useEffect(() => {
    if (!position) return;

    map.flyTo(
      [position.lat, position.lng],
      Math.max(map.getZoom(), 14),
      { duration: 0.8 }
    );
  }, [map, position, focusSignal]);

  return null;
}

/** Keep Leaflet sized correctly when the responsive container changes. */
function MapResizer() {
  const map = useMap();

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;

    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);

    const timer = window.setTimeout(() => map.invalidateSize(), 250);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [map]);

  return null;
}

export default function LocationMap({ position, focusSignal }: LocationMapProps) {
  const center: [number, number] = position
    ? [position.lat, position.lng]
    : DEFAULT_CENTER;

  return (
    <MapContainer
      center={center}
      zoom={position ? 14 : 11}
      zoomControl={false}
      scrollWheelZoom
      doubleClickZoom
      dragging
      touchZoom
      className="h-full w-full"
      aria-label="Interactive map showing your current location"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />

      <ZoomControl position="topright" />
      <MapFocus position={position} focusSignal={focusSignal} />
      <MapResizer />

      {position && (
        <Marker
          position={[position.lat, position.lng]}
          icon={locationIcon}
          title="Your current location"
          alt="Your current location"
        />
      )}
    </MapContainer>
  );
}
