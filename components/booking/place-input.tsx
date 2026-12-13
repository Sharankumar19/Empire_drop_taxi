"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, LocateFixed, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Place {
  name: string;
  lat: number;
  lng: number;
}

export function PlaceInput({
  label,
  value,
  onChange,
  placeholder,
  allowLocation = false,
}: {
  label: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  placeholder?: string;
  allowLocation?: boolean;
}) {
  const id = useId();
  const listId = `${id}-results`;
  const [query, setQuery] = useState(value?.name ?? "");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastValue = useRef(value?.name ?? "");
  const selectedName = useRef(value?.name ?? "");

  useEffect(() => {
    const next = value?.name ?? "";
    if (next !== lastValue.current) {
      lastValue.current = next;
      selectedName.current = next;
      setQuery(next);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 3 || text === selectedName.current) {
      setResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(text)}`,
          { signal: controller.signal }
        );
        const json = await response.json();
        const next: Place[] = Array.isArray(json.results) ? json.results : [];
        setResults(next);
        setActiveIndex(next.length ? 0 : -1);
        setOpen(true);
      } catch (fetchError) {
        if ((fetchError as Error)?.name !== "AbortError") setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function choose(place: Place) {
    selectedName.current = place.name;
    lastValue.current = place.name;
    setQuery(place.name);
    onChange(place);
    setOpen(false);
    setResults([]);
    setActiveIndex(-1);
  }

  function clear() {
    selectedName.current = "";
    lastValue.current = "";
    setQuery("");
    onChange(null);
    setResults([]);
    setOpen(false);
  }

  async function useMyLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Location is not supported by this browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `/api/geocode/reverse?lat=${latitude}&lng=${longitude}`
          );
          const json = await response.json();
          if (!response.ok) throw new Error(json.error || "Location not found");
          choose({ name: json.name, lat: json.lat, lng: json.lng });
        } catch (locationError) {
          setError(
            locationError instanceof Error
              ? locationError.message
              : "Could not find your location."
          );
        } finally {
          setLocating(false);
        }
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError("Location permission was denied. You can enter pickup manually.");
        } else if (geoError.code === geoError.TIMEOUT) {
          setError("Location request timed out. Please try again or enter pickup manually.");
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setError("Your location is unavailable. Please try again or enter pickup manually.");
        } else {
          setError(geoError.message || "Could not get your location. Please enter pickup manually.");
        }
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || !results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? results.length - 1 : current - 1
      );
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      choose(results[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground"
      >
        {label}
      </label>

      <div className="relative mt-1.5">
        <MapPin
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />

        <input
          id={id}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined
          }
          value={query}
          onChange={(event) => {
            const next = event.target.value;
            setQuery(next);
            if (value && Number.isFinite(value.lat) && Number.isFinite(value.lng)) {
              // Keep detected/selected coordinates; allow manual address text edits.
              selectedName.current = "";
              lastValue.current = next;
              onChange({ ...value, name: next });
            } else {
              if (value) onChange(null);
              selectedName.current = "";
              lastValue.current = "";
            }
            setError("");
          }}
          onFocus={() => {
            if (results.length) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder || "City or place"}
          autoComplete="off"
          className="h-11 w-full border border-border bg-white pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#3D4348] focus:outline-none focus:ring-2 focus:ring-brand/45"
        />

        {query ? (
          <button
            type="button"
            onClick={clear}
            aria-label={`Clear ${label.toLowerCase()}`}
            className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : loading ? (
          <Loader2
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        ) : null}

        {open && loading ? (
          <Loader2
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {allowLocation && (
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="mt-1.5 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-60"
        >
          {locating ? (
            <Loader2 className="size-3 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="size-3" aria-hidden="true" />
          )}
          {locating ? "Detecting your location…" : "Use My Current Location"}
        </button>
      )}

      {error && (
        <p role="status" className="mt-1.5 text-[0.7rem] text-destructive">
          {error}
        </p>
      )}

      {open && results.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-auto border border-border bg-white py-1 shadow-[0_20px_50px_-24px_rgba(23,23,23,0.45)]"
        >
          {results.map((place, index) => (
            <li
              key={`${place.name}-${place.lat}-${place.lng}`}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={activeIndex === index}
              onMouseDown={(event) => {
                event.preventDefault();
                choose(place);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              className={cn(
                "flex cursor-pointer items-start gap-2.5 px-3 py-2.5 text-sm",
                activeIndex === index ? "bg-brand/20" : "hover:bg-muted"
              )}
            >
              <MapPin
                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="leading-5">{place.name}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
