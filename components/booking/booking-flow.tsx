"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Briefcase, Check, Clock, Loader2, MessageCircle, Plane, Repeat, Snowflake, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlaceInput, Place } from "./place-input";
import { calcFare } from "@/services/fare";
import { CarArt, CarCategory } from "./car-art";
import { vehicleImage } from "@/lib/vehicle-images";
import { fleetVehicles } from "@/lib/fleet";
import { site, whatsappLink } from "@/lib/site";
import type { MapCoords } from "@/components/map/location-map";

const LocationMap = dynamic(() => import("@/components/map/location-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" />,
});

/* ---------------- types & helpers ---------------- */

interface Vehicle {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  seats: number;
  bags: number;
  ac: boolean;
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  nightChargePercent: number;
  category?: CarCategory; // optional: set in admin
  image?: string; // optional: uploaded photo; falls back to illustrated car
}

function vehicleId(v: Vehicle) {
  return String(v.id ?? v._id ?? v.slug);
}

type TripKey = "one-way" | "round-trip" | "airport" | "local";

const TRIPS: { key: TripKey; label: string; Icon: typeof Clock }[] = [
  { key: "one-way", label: "One way", Icon: ArrowRight },
  { key: "round-trip", label: "Round trip", Icon: Repeat },
  { key: "airport", label: "Airport", Icon: Plane },
  { key: "local", label: "Local rental", Icon: Clock },
];

/** Accepts ?trip=oneway (from Services cards) and ?tripType=One way (from hero widget). */
function parseTrip(raw: string | null): TripKey {
  const t = (raw ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (t.includes("round")) return "round-trip";
  if (t.includes("air")) return "airport";
  if (t.includes("local")) return "local";
  return "one-way";
}

function categoryOf(v: Vehicle): CarCategory {
  if (v.category) return v.category;
  const s = `${v.slug} ${v.name}`.toLowerCase();
  if (/traveller|traveler|tempo/.test(s)) return "traveller";
  if (/crysta|premium/.test(s)) return "premium";
  if (/hatch|swift|tiago|i10/.test(s)) return "hatchback";
  if (/suv|ertiga|xl6|scorpio/.test(s)) return "suv";
  if (/muv|innova|marazzo/.test(s)) return "muv";
  if (/sedan|dzire|etios|aura/.test(s)) return "sedan";
  return v.seats >= 12 ? "traveller" : v.seats >= 7 ? "muv" : v.seats >= 6 ? "suv" : "sedan";
}

const TONE: Record<CarCategory, string> = {
  hatchback: "from-rose-100 to-orange-50",
  sedan: "from-amber-100 to-yellow-50",
  suv: "from-sky-100 to-blue-50",
  muv: "from-emerald-100 to-teal-50",
  premium: "from-violet-100 to-fuchsia-50",
  traveller: "from-slate-200 to-zinc-50",
};

const FILTERS: { key: string; label: string; test: (v: Vehicle, c: CarCategory) => boolean }[] = [
  { key: "all", label: "All cars", test: () => true },
  { key: "sedan", label: "Sedan", test: (_v, c) => c === "sedan" },
  { key: "mpv", label: "MPV", test: (_v, c) => c === "muv" || c === "premium" || c === "suv" },
  { key: "van", label: "Van", test: (_v, c) => c === "traveller" },
];

// Development-only fallback. Derived from the central fleet config so the
// rate and vehicle list never diverge from the real fleet.
const DEV_FALLBACK: Vehicle[] = fleetVehicles.map((vehicle, index) => ({
  _id: `dev-${index + 1}`,
  name: vehicle.name,
  slug: vehicle.slug,
  seats: vehicle.seats,
  bags: vehicle.bags,
  ac: vehicle.ac,
  ratePerKm: vehicle.ratePerKm,
  minKmPerDay: vehicle.minKmPerDay,
  driverBata: vehicle.driverBata,
  nightChargePercent: vehicle.nightChargePercent,
  image: vehicle.image,
}));

const PHONE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/** Smoothly animates between fare values. Replaces react-countup (smaller bundle). */
function Rupees({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!ref.current) return;
    if (reduce) {
      ref.current.textContent = inr(value);
      prev.current = value;
      return;
    }
    const controls = animate(prev.current, value, {
      duration: 0.5,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = inr(Math.round(v));
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, reduce]);

  return <span ref={ref}>{inr(value)}</span>;
}

function VehicleSkeleton() {
  return (
    <div className="min-w-[250px] overflow-hidden border border-border bg-white md:min-w-0">
      <div className="h-32 animate-pulse bg-muted motion-reduce:animate-none" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 animate-pulse bg-muted motion-reduce:animate-none" />
        <div className="h-3 w-1/2 animate-pulse bg-muted motion-reduce:animate-none" />
        <div className="ml-auto h-6 w-24 animate-pulse bg-muted motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function Stepper({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Trip details", "Choose your car", "Confirm"];
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Booking progress">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = current > n;
        const active = current === n;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                done ? "bg-mint text-white" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {done ? <Check className="h-4 w-4" /> : n}
            </span>
            <span className={`hidden sm:inline ${active ? "font-semibold" : "text-muted-foreground"}`}>{label}</span>
            {n < 3 && <span className="mx-1 h-px w-6 bg-border sm:w-10" />}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- main component ---------------- */

function BookingFlow() {
  const sp = useSearchParams();
  const reduce = useReducedMotion();

  const [tripKey, setTripKey] = useState<TripKey>(parseTrip(sp.get("trip") ?? sp.get("tripType")));
  const [phone, setPhone] = useState(sp.get("phone") || "");
  const [pickup, setPickup] = useState<Place | null>(
    sp.get("pickup") ? { name: sp.get("pickup")!, lat: Number(sp.get("plat")), lng: Number(sp.get("plng")) } : null
  );
  const [drop, setDrop] = useState<Place | null>(
    sp.get("drop") ? { name: sp.get("drop")!, lat: Number(sp.get("dlat")), lng: Number(sp.get("dlng")) } : null
  );
  const [date, setDate] = useState(sp.get("date") || "");
  const [time, setTime] = useState(sp.get("time") || "");
  const [returnDate, setReturnDate] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: real users never fill this

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleState, setVehicleState] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState("all");
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);

  const [distance, setDistance] = useState<number | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [distLoading, setDistLoading] = useState(false);
  const [distError, setDistError] = useState("");

  const [today, setToday] = useState(""); // set after mount: server is UTC, users are IST
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ bookingId: string; fare: { total: number; bata?: number }; waMessage: string } | null>(null);
  const [mapFocus, setMapFocus] = useState(0);

  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);

  /* vehicles: real data only (a fake fallback would create bookings with invalid vehicle ids) */
  const loadVehicles = useCallback((signal?: AbortSignal) => {
    setVehicleState("loading");
    fetch("/api/vehicles", { signal })
      .then((r) => {
        if (!r.ok) throw new Error("bad response");
        return r.json();
      })
      .then((d) => {
        const list: Vehicle[] = d.vehicles ?? [];
        if (!list.length) throw new Error("empty");
        setVehicles(list);
        setVehicleState("ready");
      })
      .catch((e) => {
        if (e?.name === "AbortError") return;
        if (process.env.NODE_ENV === "development") {
          setVehicles(DEV_FALLBACK);
          setVehicleState("ready");
        } else {
          setVehicleState("error");
        }
      });
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    loadVehicles(ctrl.signal);
    return () => ctrl.abort();
  }, [loadVehicles]);

  /* distance: cancel stale requests, reset on change, show errors */
  useEffect(() => {
    setDistance(null);
    setDuration(null);
    setDistError("");
    if (!pickup || !drop) return;
    if (pickup.name === drop.name) {
      setDistError("Pickup and drop cannot be the same place.");
      return;
    }
    const ctrl = new AbortController();
    setDistLoading(true);
    fetch("/api/distance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: pickup, to: drop }),
      signal: ctrl.signal,
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Could not calculate distance");
        return d;
      })
      .then((d) => {
        setDistance(d.distanceKm);
        setDuration(d.durationMin);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setDistError(e instanceof Error ? e.message : "Could not calculate distance");
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setDistLoading(false);
      });
    return () => ctrl.abort();
  }, [pickup, drop]);

  const pickupDateTime = useMemo(() => {
    if (!date || !time) return null;
    const d = new Date(`${date}T${time}`);
    return isNaN(d.getTime()) ? null : d;
  }, [date, time]);

  const fares = useMemo(() => {
    const out: Record<string, ReturnType<typeof calcFare> | null> = {};
    for (const v of vehicles) {
      const vid = vehicleId(v);
      out[vid] = null;
      if (distance === null || !pickupDateTime) continue;
      if (tripKey === "round-trip" && !returnDate) continue;
      try {
        out[vid] = calcFare({
          tripType: tripKey,
          distanceKm: distance,
          durationMin: duration || 0,
          vehicle: v,
          pickupDateTime,
          returnDate: returnDate ? new Date(returnDate) : undefined,
        });
      } catch {
        out[vid] = null;
      }
    }
    return out;
  }, [vehicles, distance, duration, pickupDateTime, tripKey, returnDate]);

  const visibleVehicles = useMemo(() => {
    const f = FILTERS.find((x) => x.key === filter) ?? FILTERS[0];
    return vehicles.filter((v) => f.test(v, categoryOf(v)));
  }, [vehicles, filter]);

  const selected = vehicles.find((v) => vehicleId(v) === selectedVehicle) ?? null;
  const selectedFare = selected ? fares[vehicleId(selected)] : null;
  const tripReady = !!(pickup && drop && distance !== null && pickupDateTime);
  const stepIndex: 1 | 2 | 3 = !tripReady ? 1 : !selected ? 2 : 3;

  function validate(): string {
    if (!pickup || !drop) return "Choose pickup and drop locations.";
    if (pickup.name === drop.name) return "Pickup and drop cannot be the same place.";
    if (distLoading) return "Please wait while distance is being calculated.";
    if (distance === null) return "Distance could not be calculated. Please check pickup and drop locations.";
    if (!pickupDateTime) return "Choose pickup date and time.";
    if (pickupDateTime.getTime() < Date.now() + 30 * 60 * 1000) return "Pickup time must be at least 30 minutes from now.";
    if (tripKey === "round-trip") {
      if (!returnDate) return "Choose a return date for round trips.";
      if (returnDate < date) return "Return date cannot be before the pickup date.";
    }
    if (!selected) return "Choose a car.";
    if (!selectedFare) return "Estimated fare could not be calculated. Please check trip details.";
    if (name.trim().length < 2) return "Enter your name.";
    if (!PHONE_RE.test(phone)) return "Enter a valid 10-digit mobile number.";
    if (email && !EMAIL_RE.test(email)) return "Enter a valid email or leave it empty.";
    return "";
  }

  async function confirm() {
    if (loading) return;
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (!pickup || !drop || !selected || !selectedFare || !pickupDateTime || distance === null) {
      setError("Please complete the booking details before continuing.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const payload = {
        tripType: tripKey,
        phone,
        customerName: name.trim(),
        email: email || "",
        pickup: { name: pickup.name, lat: pickup.lat, lng: pickup.lng },
        drop: { name: drop.name, lat: drop.lat, lng: drop.lng },
        pickupDateTime: pickupDateTime.toISOString(),
        returnDate: tripKey === "round-trip" && returnDate ? new Date(`${returnDate}T00:00:00`).toISOString() : undefined,
        vehicleId: vehicleId(selected),
        distanceKm: distance,
        durationMin: duration ?? undefined,
        notes: notes.trim() || undefined,
        honeypot: "",
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { bookingId?: string; fare?: { total: number; bata?: number }; error?: unknown };
      if (!res.ok || !data.bookingId || !data.fare) {
        const msg = typeof data.error === "string" ? data.error : "Could not create booking request. Please try again.";
        throw new Error(msg);
      }

      const travelDate = pickupDateTime.toLocaleString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const tripLabelMap: Record<TripKey, string> = {
        "one-way": "One Way",
        "round-trip": "Round Trip",
        "airport": "Airport Transfer",
        "local": "Local Rental",
      };
      const tripLabel = tripLabelMap[tripKey];
      const totalFare = Number(data.fare.total || 0);
      const bata = Number(data.fare.bata || 0);
      const driverAllowance = bata > 0 ? `Included (₹${bata.toLocaleString("en-IN")})` : "Included";
      const contactNumber = site.phoneDisplay || "WhatsApp us";

      const message = [
        "Thanks for Choosing Empire Drop Taxi.",
        "",
        "Your Booking Details:",
        "",
        `Booking ID: ${data.bookingId}`,
        "",
        `Pickup Location: ${pickup.name}`,
        "",
        `Drop Location: ${drop.name}`,
        "",
        `Pickup Date/Time: ${travelDate}`,
        "",
        `Trip Type: ${tripLabel}`,
        "",
        `Total KM: ${distance} km`,
        "",
        `Total Trip Fare: ₹${totalFare.toLocaleString("en-IN")}`,
        "",
        `Rate Per KM: ₹${Number(selected.ratePerKm).toLocaleString("en-IN")}`,
        "",
        `Driver Allowance: ${driverAllowance}`,
        "",
        "Toll, parking and permit charges extra.",
        "",
        `For any questions, please contact ${contactNumber}.`,
        "",
        site.url,
      ].join("\n");

      const url = whatsappLink(message);
      window.open(url, "_blank", "noopener,noreferrer");
      setResult({ bookingId: data.bookingId, fare: { total: totalFare, bata }, waMessage: message });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open WhatsApp. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  /* ---------------- WhatsApp handoff (not a confirmed booking) ---------------- */
  if (result) {
    const waHref = whatsappLink(result.waMessage);

    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-xl py-10 text-center"
      >
        <motion.span
          initial={reduce ? false : { scale: 0.82, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.08, type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto flex size-14 items-center justify-center bg-brand text-brand-foreground"
        >
          <MessageCircle className="size-7" strokeWidth={2} aria-hidden="true" />
        </motion.span>

        <p className="eyebrow mt-6 text-muted-foreground">WhatsApp booking request</p>
        <h2 className="display mt-3 text-3xl text-foreground md:text-4xl">
          Send your booking request.
        </h2>
        <p className="mt-4 text-sm text-muted-foreground">
          Your booking details were prepared for WhatsApp. The booking is confirmed only after our team replies.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Booking ID: <span className="font-semibold text-foreground">{result.bookingId}</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Estimated fare{" "}
          <span className="font-bold text-foreground">
            {inr(result.fare.total)}
          </span>
          . Pay the driver after the trip.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            nativeButton={false}
            render={<a href={waHref} target="_blank" rel="noreferrer noopener" />}
            className="rounded-none bg-[#25D366] px-5 text-white hover:bg-[#1fb85a]"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Open WhatsApp
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-none px-5"
            onClick={() => { setResult(null); setError(""); }}
          >
            Edit details
          </Button>
        </div>
      </motion.div>
    );
  }

  /* ---------------- form ---------------- */
  return (
    <div className="mx-auto max-w-6xl">
      <Stepper current={stepIndex} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* LEFT: trip details */}
        <div className="h-fit space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-24">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Trip type">
            {TRIPS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                aria-pressed={tripKey === key}
                onClick={() => setTripKey(key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  tripKey === key ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <PlaceInput
            label="Pickup"
            value={pickup}
            onChange={(p) => { setPickup(p); if (p) setMapFocus((n) => n + 1); }}
            placeholder="Pickup city or place"
            allowLocation
          />
          <PlaceInput label="Drop" value={drop} onChange={setDrop} placeholder="Drop city or place" />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="trip-date">Date</Label>
              <Input id="trip-date" type="date" min={today || undefined} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-xl" />
            </div>
            <div>
              <Label htmlFor="trip-time">Time</Label>
              <Input id="trip-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 rounded-xl" />
            </div>
          </div>

          {tripKey === "round-trip" && (
            <div>
              <Label htmlFor="trip-return">Return date</Label>
              <Input id="trip-return" type="date" min={date || today || undefined} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="mt-1 rounded-xl" />
            </div>
          )}

          <div aria-live="polite" className="min-h-[2.5rem] rounded-2xl bg-muted/60 px-4 py-2.5 text-sm">
            {distLoading ? (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Calculating distance…
              </span>
            ) : distError ? (
              <span className="text-destructive">{distError}</span>
            ) : distance !== null ? (
              <span>
                <strong>{distance} km</strong>
                {duration ? ` • about ${Math.floor(duration / 60)}h ${duration % 60}m` : ""}
              </span>
            ) : (
              <span className="text-muted-foreground">Choose pickup and drop to see the distance.</span>
            )}
          </div>

          {pickup && Number.isFinite(pickup.lat) && Number.isFinite(pickup.lng) && (
            <div>
              <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">Pickup location on map</p>
              <div className="h-44 overflow-hidden rounded-2xl border border-border bg-muted">
                <LocationMap position={{ lat: pickup.lat, lng: pickup.lng }} focusSignal={mapFocus} />
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Pickup coordinates: {pickup.lat.toFixed(5)}, {pickup.lng.toFixed(5)}
              </p>
            </div>
          )}
        </div>

        {/* RIGHT: cars + details + summary */}
        <div className="min-w-0 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-bold">Choose your car</h2>
              <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter cars">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      filter === f.key ? "border-foreground bg-foreground text-background" : "border-border bg-card hover:border-primary/60"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {vehicleState === "error" ? (
              <div className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
                <p className="text-sm">We could not load the cars right now.</p>
                <Button type="button" variant="outline" className="mt-3 rounded-full" onClick={() => loadVehicles()}>
                  Try again
                </Button>
              </div>
            ) : (
              <div
                role="radiogroup"
                aria-label="Choose your car"
                className="-mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 xl:grid-cols-3"
              >
                {vehicleState === "loading" && Array.from({ length: 3 }).map((_, i) => <VehicleSkeleton key={i} />)}

                {vehicleState === "ready" && visibleVehicles.length === 0 && (
                  <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No cars in this category yet.</p>
                )}

                {vehicleState === "ready" &&
                  visibleVehicles.map((v) => {
                    const vid = vehicleId(v);
                    const cat = categoryOf(v);
                    const f = fares[vid];
                    const isSel = selectedVehicle === vid;
                    const image =
                      v.image && !v.image.startsWith("/images/cars/")
                        ? v.image
                        : vehicleImage(v.slug, v.name);
                    return (
                      <motion.button
                        key={vid}
                        type="button"
                        role="radio"
                        aria-checked={isSel}
                        onClick={() => setSelectedVehicle(vid)}
                        whileHover={reduce ? undefined : { y: -4 }}
                        whileTap={reduce ? undefined : { scale: 0.98 }}
                        className={`group relative min-w-[250px] snap-start overflow-hidden rounded-3xl border-2 bg-card text-left transition-all md:min-w-0 ${
                          isSel ? "border-primary shadow-xl ring-4 ring-primary/20" : "border-border hover:border-primary/50 hover:shadow-lg"
                        }`}
                      >
                        <div className={`relative h-32 bg-gradient-to-br ${TONE[cat]} dark:from-white/10 dark:to-white/5`}>
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgba(0,0,0,.08)_1px,transparent_1px)] [background-size:14px_14px]"
                          />
                          {image ? (
                            <Image src={image} alt={v.name} fill sizes="(max-width:768px) 260px, 320px" className="object-contain p-3" />
                          ) : (
                            <CarArt
                              category={cat}
                              label={v.name}
                              className="absolute inset-x-3 bottom-1 h-[6.5rem] w-[calc(100%-1.5rem)] drop-shadow-md transition-transform duration-500 group-hover:translate-x-2"
                            />
                          )}
                          {v.slug === "sedan" && (
                            <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">Popular</span>
                          )}
                          {v.slug === "toyota-etios" && (
                            <span className="absolute left-3 top-3 rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-bold text-white">Best value</span>
                          )}
                          {isSel && (
                            <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </div>

                        <div className="p-4">
                          <div className="font-heading font-bold leading-tight">{v.name}</div>
                          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{v.seats} seats</span>
                            <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{v.bags} bags</span>
                            <span className="inline-flex items-center gap-1"><Snowflake className="h-3.5 w-3.5" />{v.ac ? "AC" : "Non-AC"}</span>
                          </div>
                          <div className="mt-3 flex items-end justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">{inr(v.ratePerKm)}/km</span>
                            {f ? (
                              <div className="text-right">
                                <div className="text-xl font-bold text-foreground"><Rupees value={f.total} /></div>
                                <div className="text-[10px] text-muted-foreground">
                                  base {inr(f.base)} + bata {inr(f.bata)}
                                  {f.night ? ` + night ${inr(f.night)}` : ""}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {tripKey === "round-trip" && !returnDate ? "Add return date" : "Add trip details"}
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
              </div>
            )}
          </div>

          {/* passenger details appear once a car is chosen */}
          <AnimatePresence initial={false}>
            {selected && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4 rounded-3xl border border-border bg-card p-5 shadow-sm"
              >
                <h2 className="font-heading text-xl font-bold">Your details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="b-name">Name</Label>
                    <Input id="b-name" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <Label htmlFor="b-phone">Mobile</Label>
                    <Input
                      id="b-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile"
                      className="mt-1 rounded-xl"
                    />
                  </div>
                  <div>
                    <Label htmlFor="b-email">Email (optional)</Label>
                    <Input id="b-email" type="email" autoComplete="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <Label htmlFor="b-notes">Notes (optional)</Label>
                    <Input id="b-notes" maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Luggage, stops, child seat…" className="mt-1 rounded-xl" />
                  </div>
                </div>
                {/* honeypot */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* summary + confirm (sticks to the bottom on mobile) */}
          <div className="sticky bottom-3 z-20 rounded-3xl border border-border bg-card/95 p-4 shadow-2xl backdrop-blur">
            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 text-sm">
                {selected ? (
                  <>
                    <div className="truncate font-semibold">{selected.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {pickup?.name ?? "Pickup"} → {drop?.name ?? "Drop"}
                      {distance !== null ? ` • ${distance} km` : ""}
                    </div>
                  </>
                ) : (
                  <span className="text-muted-foreground">Pick a car to see your total.</span>
                )}
              </div>
              <div className="flex items-center gap-4">
                {selectedFare && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-foreground"><Rupees value={selectedFare.total} /></div>
                    <div className="text-[10px] text-muted-foreground">Toll, parking and permit extra</div>
                  </div>
                )}
                <Button
                  type="button"
                  onClick={confirm}
                  disabled={loading || !selected}
                  className="h-12 rounded-2xl bg-primary px-6 font-bold text-primary-foreground"
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Opening WhatsApp…</span>
                  ) : (
                    "Confirm booking"
                  )}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">No advance payment. Pay the driver after the trip.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookingFlowWrapped() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-muted" />}>
      <BookingFlow />
    </Suspense>
  );
}