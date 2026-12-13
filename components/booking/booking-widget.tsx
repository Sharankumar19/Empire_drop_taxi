"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Loader2, MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { PlaceInput, type Place } from "./place-input";
import { vehicleImage } from "@/lib/vehicle-images";
import { fleetVehicles } from "@/lib/fleet";
import { site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const tripTypes = [
  { key: "oneway", label: "One way", message: "One way" },
  { key: "roundtrip", label: "Round trip", message: "Round trip" },
  { key: "airport", label: "Airport", message: "Airport transfer" },
  { key: "local", label: "Local", message: "Local rental" },
] as const;

// Short labels keep the four-up vehicle picker legible; the full name is sent
// to WhatsApp so the enquiry is unambiguous.
const CAR_LABELS: Record<string, string> = {
  sedan: "Dzire",
  "toyota-etios": "Etios",
  "innova-crysta": "Crysta",
  "force-urbania": "Urbania",
};

const carTypes = fleetVehicles.map((vehicle) => ({
  id: vehicle.name,
  label: CAR_LABELS[vehicle.slug] ?? vehicle.name,
  slug: vehicle.slug,
  seats: `${vehicle.seats} seats`,
  image: vehicle.image,
}));

const inputClass =
  "h-11 w-full border border-border bg-white px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#3D4348] focus:outline-none focus:ring-2 focus:ring-brand/45";

const labelClass =
  "text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground";

const EASE = [0.22, 1, 0.36, 1] as const;

export function BookingWidget() {
  const reduce = useReducedMotion();
  const [trip, setTrip] = useState<(typeof tripTypes)[number]["key"]>("oneway");
  const [name, setName] = useState("");
  const [carType, setCarType] = useState(fleetVehicles[0]?.name ?? "Sedan");
  const [phone, setPhone] = useState("");
  const [pickup, setPickup] = useState<Place | null>(null);
  const [drop, setDrop] = useState<Place | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [today, setToday] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const now = new Date();
    setToday(
      new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10)
    );
  }, []);

  const bookingHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set("trip", trip);
    if (pickup) {
      params.set("pickup", pickup.name);
      params.set("plat", String(pickup.lat));
      params.set("plng", String(pickup.lng));
    }
    if (drop) {
      params.set("drop", drop.name);
      params.set("dlat", String(drop.lat));
      params.set("dlng", String(drop.lng));
    }
    if (date) params.set("date", date);
    if (time) params.set("time", time);
    return `/booking?${params.toString()}`;
  }, [trip, pickup, drop, date, time]);

  function submit() {
    setError("");

    if (!site.whatsapp) {
      setError("WhatsApp is not configured. Please call us instead.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!pickup) {
      setError("Please choose a pickup location.");
      return;
    }
    if (!drop) {
      setError("Please choose a drop location.");
      return;
    }
    if (pickup.name === drop.name) {
      setError("Pickup and drop cannot be the same place.");
      return;
    }
    if (!date) {
      setError("Please choose a pickup date.");
      return;
    }
    if (!time) {
      setError("Please choose a pickup time.");
      return;
    }

    const selectedTrip =
      tripTypes.find((item) => item.key === trip) ?? tripTypes[0];

    const message = [
      "Hello Empire Drop Taxi,",
      "",
      "I would like to book a ride:",
      `Name: ${name.trim()}`,
      `Mobile: ${phone}`,
      `Trip type: ${selectedTrip.message}`,
      `Vehicle: ${carType}`,
      `Pickup: ${pickup.name}`,
      `Drop: ${drop.name}`,
      `Date: ${date}`,
      `Time: ${time}`,
      "",
      "Please share the fare and confirm availability.",
    ].join("\n");

    setSubmitting(true);
    window.open(
      whatsappLink(message),
      "_blank",
      "noopener,noreferrer"
    );
    window.setTimeout(() => setSubmitting(false), 700);
  }

  return (
    <motion.div
      className="w-full border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgba(0,0,0,0.65)]"
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 md:px-5">
        <div>
          <p className="eyebrow text-muted-foreground">Get a fare</p>
          <h2 className="mt-1 font-heading text-xl font-semibold tracking-[-0.045em] text-foreground">
            Plan your trip
          </h2>
        </div>
        <span className="mt-1 border border-border px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Pay after the trip
        </span>
      </div>

      <motion.div
        className="space-y-4 p-4 md:p-5"
        initial={reduce ? { opacity: 1 } : { opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
      >
        <motion.div
          role="group"
          aria-label="Trip type"
          className="grid grid-cols-4 border border-border"
        >
          {tripTypes.map((item, index) => (
            <motion.button
              key={item.key}
              type="button"
              aria-pressed={trip === item.key}
              onClick={() => {
                setTrip(item.key);
                setError("");
              }}
              className={cn(
                "h-9 border-r border-border text-[0.68rem] font-bold tracking-[-0.01em] transition-colors last:border-r-0",
                trip === item.key
                  ? "bg-[#3D4348] text-white"
                  : "bg-white text-muted-foreground hover:bg-background"
              )}
              whileHover={reduce ? undefined : { scale: 1.02 }}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.15 + index * 0.05 }}
            >
              {item.label}
            </motion.button>
          ))}
        </motion.div>

        <motion.div
          className="grid gap-3 sm:grid-cols-2"
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.2 }}
        >
          <PlaceInput
            label="Pickup"
            value={pickup}
            onChange={(place) => {
              setPickup(place);
              setError("");
            }}
            placeholder="Pickup city or place"
            allowLocation
          />
          <PlaceInput
            label="Drop"
            value={drop}
            onChange={(place) => {
              setDrop(place);
              setError("");
            }}
            placeholder="Drop city or place"
          />
        </motion.div>

        <motion.div
          className="grid grid-cols-2 gap-3"
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.25 }}
        >
          <div>
            <label htmlFor="hero-date" className={labelClass}>
              Date
            </label>
            <input
              id="hero-date"
              type="date"
              min={today || undefined}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setError("");
              }}
              className={cn(inputClass, "mt-1.5")}
            />
          </div>
          <div>
            <label htmlFor="hero-time" className={labelClass}>
              Time
            </label>
            <input
              id="hero-time"
              type="time"
              value={time}
              onChange={(event) => {
                setTime(event.target.value);
                setError("");
              }}
              className={cn(inputClass, "mt-1.5")}
            />
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
        >
          <p className={labelClass}>Vehicle</p>
          <motion.div
            className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
            variants={{
              visible: { transition: { staggerChildren: 0.06 } },
            }}
            initial="hidden"
            animate="visible"
          >
            {carTypes.map((car) => {
              const selected = carType === car.id;
              return (
                <motion.button
                  key={car.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCarType(car.id)}
                  className={cn(
                    "relative flex min-h-[4.6rem] flex-col items-center justify-end gap-1 overflow-hidden border px-1.5 pb-1.5 pt-1 text-center transition-colors",
                    selected
                      ? "border-[#3D4348] bg-background"
                      : "border-border bg-white hover:border-[#3D4348]/40"
                  )}
                  whileHover={reduce ? undefined : { y: -2, boxShadow: "0 8px 20px -8px rgba(0,0,0,0.15)" }}
                  whileTap={reduce ? undefined : { scale: 0.98 }}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
                  }}
                >
                  {selected && (
                    <motion.span
                      className="absolute right-1 top-1 flex size-3.5 items-center justify-center bg-brand text-brand-foreground"
                      initial={reduce ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
                      animate={reduce ? { scale: 1, rotate: 0 } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                    >
                      <Check className="size-2.5" aria-hidden="true" />
                    </motion.span>
                  )}
                  <span className="relative h-8 w-full">
                    <Image
                      src={car.image || vehicleImage(car.slug, car.id)}
                      alt=""
                      fill
                      sizes="90px"
                      className="object-contain"
                    />
                  </span>
                  <span className="text-[0.66rem] font-bold leading-none text-foreground">
                    {car.label}
                  </span>
                  <span className="text-[0.56rem] leading-none text-muted-foreground">
                    {car.seats}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        <motion.div
          className="grid gap-3 sm:grid-cols-2"
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.35 }}
        >
          <div>
            <label htmlFor="hero-name" className={labelClass}>
              Name
            </label>
            <input
              id="hero-name"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder="Your name"
              className={cn(inputClass, "mt-1.5")}
            />
          </div>
          <div>
            <label htmlFor="hero-phone" className={labelClass}>
              Mobile
            </label>
            <input
              id="hero-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value.replace(/\D/g, ""));
                setError("");
              }}
              placeholder="10-digit mobile"
              className={cn(inputClass, "mt-1.5")}
            />
          </div>
        </motion.div>

        <motion.div
          key={error}
          initial={reduce ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
          animate={reduce ? { opacity: 1, height: "auto" } : { opacity: 1, height: "auto" }}
          exit={reduce ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          {error && (
            <p
              role="alert"
              className="border-l-2 border-destructive bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}
        </motion.div>

        <motion.button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 bg-brand text-sm font-bold text-brand-foreground transition-colors hover:bg-[#3D4348] hover:text-white disabled:opacity-70"
          whileHover={reduce ? undefined : { scale: 1.01, boxShadow: "0 10px 30px -10px rgba(254,195,22,0.5)" }}
          whileTap={reduce ? undefined : { scale: 0.98 }}
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <MessageCircle className="size-4" aria-hidden="true" />
          )}
          {submitting ? "Opening WhatsApp…" : "Get fare on WhatsApp"}
        </motion.button>

        <motion.div
          className="flex flex-wrap items-center justify-between gap-2 text-[0.68rem] text-muted-foreground"
          initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.45 }}
        >
          <span>No advance payment</span>
          <Link
            href={bookingHref}
            className="inline-flex items-center gap-1 font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            Check instant fares
            <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}