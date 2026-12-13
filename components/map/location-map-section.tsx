"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MapCoords } from "./location-map";

const LocationMap = dynamic(() => import("./location-map"), {
  ssr: false,
  loading: () => <MapLoading />,
});

const SERVICE_AREA_LABEL = "Cuddalore";

const PERMISSION_DENIED = 1;
const TIMEOUT = 3;

type LocationStatus =
  | "idle"
  | "locating"
  | "granted"
  | "denied"
  | "unavailable"
  | "timeout"
  | "unsupported";

const errorMessages: Partial<Record<LocationStatus, string>> = {
  denied: `Location access is off. Showing our ${SERVICE_AREA_LABEL} service area instead. You can still browse and book as usual.`,
  unavailable: `We couldn't determine your location. Showing our ${SERVICE_AREA_LABEL} service area instead.`,
  timeout: `Location detection took too long. Showing our ${SERVICE_AREA_LABEL} service area instead.`,
  unsupported: `Your browser doesn't support location detection. Showing our ${SERVICE_AREA_LABEL} service area instead.`,
};

export function LocationMapSection() {
  const [status, setStatus] = useState<LocationStatus>("idle");
  const [position, setPosition] = useState<MapCoords | null>(null);
  const [focusSignal, setFocusSignal] = useState(0);
  const [showMap, setShowMap] = useState(false);

  const mountedRef = useRef(true);
  const requestedRef = useRef(false);
  const mapHostRef = useRef<HTMLDivElement>(null);

  // The map (and its Leaflet bundle) only loads when the section approaches
  // the viewport. Location permission is requested once, on first mount.
  useEffect(() => {
    const node = mapHostRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShowMap(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const locate = useCallback(() => {
    if (typeof window === "undefined") return;

    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }

    setStatus("locating");

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!mountedRef.current) return;

        setPosition({ lat: coords.latitude, lng: coords.longitude });
        setStatus("granted");
        setFocusSignal((signal) => signal + 1);
      },
      (error) => {
        if (!mountedRef.current) return;

        setStatus(
          error.code === PERMISSION_DENIED
            ? "denied"
            : error.code === TIMEOUT
              ? "timeout"
              : "unavailable"
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  }, []);

  // Ask once when the visitor opens the site. getCurrentPosition is a
  // one-shot read, so there is no watcher to clean up on unmount.
  useEffect(() => {
    if (requestedRef.current) return;
    requestedRef.current = true;
    locate();
  }, [locate]);

  const errorMessage = errorMessages[status];

  return (
    <section
      id="near-you"
      aria-labelledby="location-map-heading"
      className="border-b border-border bg-white py-20 md:py-28"
    >
      <div className="page-shell">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 xl:gap-24">
          <div>
            <div className="flex items-center gap-3">
              <span className="eyebrow text-muted-foreground">Near you</span>
              <span className="h-px w-12 bg-brand" aria-hidden="true" />
              <span className="text-[0.62rem] font-bold tracking-[0.16em] text-muted-foreground">
                07
              </span>
            </div>

            <h2
              id="location-map-heading"
              className="display mt-5 text-[clamp(2.3rem,4.6vw,4rem)] text-foreground"
            >
              Start from
              <br />
              where you are.
            </h2>

            <p className="prose-editorial mt-6 max-w-md">
              Allow location access to see your pickup point on the map. If you
              would rather not, we&apos;ll show our {SERVICE_AREA_LABEL} service
              area instead — you can still browse and book as usual.
            </p>

            <div
              role="status"
              aria-live="polite"
              className="mt-7 min-h-6"
            >
              {status === "locating" && (
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-muted-foreground">
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-[#3D4348]/20 border-t-ink"
                  />
                  Detecting your location…
                </span>
              )}

              {status === "granted" && (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4ed8]">
                  <MapPin className="size-4" aria-hidden="true" />
                  Showing your current location.
                </span>
              )}

              {errorMessage && (
                <span className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {errorMessage}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={locate}
              disabled={status === "locating"}
              className="mt-6 inline-flex h-11 items-center gap-2 bg-brand px-5 text-sm font-bold text-brand-foreground transition-colors hover:bg-[#3D4348] hover:text-white disabled:cursor-wait disabled:opacity-70"
            >
              {errorMessage ? (
                <RotateCw className="size-4" aria-hidden="true" />
              ) : (
                <LocateFixed className="size-4" aria-hidden="true" />
              )}
              {status === "locating"
                ? "Detecting location…"
                : errorMessage
                  ? "Try again"
                  : "Use my location"}
            </button>

            <p className="mt-4 max-w-sm text-xs leading-5 text-muted-foreground">
              We read your location once, only to centre the map. It is never
              stored or tracked in the background.
            </p>
          </div>

          <div>
            <div
              ref={mapHostRef}
              className="relative h-[340px] overflow-hidden border border-border bg-muted sm:h-[400px] lg:h-[460px]"
            >
              {showMap ? (
                <LocationMap
                  position={position}
                  focusSignal={focusSignal}
                />
              ) : (
                <MapLoading />
              )}

              {status === "locating" && (
                <div className="pointer-events-none absolute left-3 top-3 z-[900] inline-flex items-center gap-2 bg-white/95 px-3 py-1.5 text-[0.7rem] font-semibold text-foreground shadow-sm">
                  <span
                    aria-hidden="true"
                    className="size-3 animate-spin rounded-full border-2 border-[#3D4348]/20 border-t-ink"
                  />
                  Detecting your location…
                </div>
              )}

              <button
                type="button"
                onClick={locate}
                disabled={status === "locating"}
                aria-label="Center the map on my current location"
                title="Center the map on my current location"
                className={cn(
                  "absolute bottom-3 left-3 z-[900] inline-flex size-11 items-center justify-center border border-border bg-white text-foreground shadow-md transition-colors hover:bg-brand disabled:cursor-wait disabled:opacity-70",
                  status === "granted" && "text-[#1d4ed8]"
                )}
              >
                {status === "locating" ? (
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-[#3D4348]/20 border-t-ink"
                  />
                ) : (
                  <LocateFixed className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MapLoading() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center bg-muted"
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <span className="size-6 animate-spin rounded-full border-2 border-[#3D4348]/20 border-t-ink" />
        <span className="text-xs font-semibold">Loading map…</span>
      </div>
    </div>
  );
}
