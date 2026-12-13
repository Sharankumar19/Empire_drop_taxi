"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  MoveHorizontal,
  Snowflake,
  Users,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";
import {
  fleetCategory,
  fleetUseCase,
  vehicleImage,
} from "@/lib/vehicle-images";

export interface FleetVehicle {
  id: string;
  name: string;
  slug: string;
  seats: number;
  bags: number;
  ac: boolean;
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  image?: string;
}

const inr = (value: number) => `₹${Number(value).toLocaleString("en-IN")}`;
const AUTO_MS = 5000;
const RESUME_MS = 8000;
const EASE = [0.22, 1, 0.36, 1] as const;

export function FleetShowcase({ vehicles }: { vehicles: FleetVehicle[] }) {
  const [selectedId, setSelectedId] = useState(vehicles[0]?.id ?? "");
  const [paused, setPaused] = useState(false);
  const selected =
    vehicles.find((vehicle) => vehicle.id === selectedId) ?? vehicles[0];
  const reduce = useReducedMotion();
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const hoveringRef = useRef(false);
  const focusWithinRef = useRef(false);
  const resumeTimer = useRef<number | null>(null);

  const rotateY = useMotionValue(0);
  const rotateX = useMotionValue(0);
  const springY = useSpring(rotateY, { stiffness: 160, damping: 18 });
  const springX = useSpring(rotateX, { stiffness: 160, damping: 18 });

  useEffect(() => {
    return () => {
      if (resumeTimer.current !== null) {
        window.clearTimeout(resumeTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (paused || vehicles.length <= 1) return;

    const interval = window.setInterval(() => {
      setSelectedId((current) => {
        const currentIndex = vehicles.findIndex(
          (vehicle) => vehicle.id === current
        );
        return vehicles[(currentIndex + 1) % vehicles.length].id;
      });
    }, AUTO_MS);

    return () => window.clearInterval(interval);
  }, [paused, vehicles]);

  function clearResumeTimer() {
    if (resumeTimer.current !== null) {
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = null;
    }
  }

  function pauseBriefly() {
    setPaused(true);
    clearResumeTimer();
    resumeTimer.current = window.setTimeout(() => {
      resumeTimer.current = null;
      if (!hoveringRef.current && !focusWithinRef.current) setPaused(false);
    }, RESUME_MS);
  }

  function selectVehicle(id: string) {
    setSelectedId(id);
    pauseBriefly();
  }

  function onMouseEnter() {
    if (vehicles.length <= 1) return;
    hoveringRef.current = true;
    clearResumeTimer();
    setPaused(true);
  }

  function onMouseLeave() {
    if (vehicles.length <= 1) return;
    hoveringRef.current = false;
    if (!focusWithinRef.current) setPaused(false);
  }

  function onFocusCapture() {
    if (vehicles.length <= 1) return;
    focusWithinRef.current = true;
    clearResumeTimer();
    setPaused(true);
  }

  function onBlurCapture(event: React.FocusEvent<HTMLDivElement>) {
    if (vehicles.length <= 1) return;
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      focusWithinRef.current = false;
      if (!hoveringRef.current) setPaused(false);
    }
  }

  if (!selected) return null;

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType === "touch") return;
    dragStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current || reduce) return;
    const dx = event.clientX - dragStart.current.x;
    const dy = event.clientY - dragStart.current.y;
    rotateY.set(Math.max(-10, Math.min(10, dx * 0.06)));
    rotateX.set(Math.max(-6, Math.min(6, -dy * 0.05)));
  }

  function onPointerUp() {
    dragStart.current = null;
    rotateY.set(0);
    rotateX.set(0);
  }

  return (
    <div
      className="grid gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocusCapture={onFocusCapture}
      onBlurCapture={onBlurCapture}
    >
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="group relative overflow-hidden border border-border bg-white"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] [background-size:48px_48px]"
          />
          <div
            aria-hidden="true"
            className="absolute right-[-12%] top-[12%] size-[70%] rounded-full bg-brand/85"
          />

          <div className="relative flex min-h-[21rem] items-center justify-center p-6 md:min-h-[28rem] md:p-10">
            <motion.div
              style={
                reduce
                  ? undefined
                  : { rotateX: springX, rotateY: springY, transformPerspective: 1200 }
              }
              className="relative aspect-[7/4] w-full max-w-[40rem] will-change-transform"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={selected.id}
                  initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                  transition={{ duration: reduce ? 0 : 0.55, ease: EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={
                      selected.image ||
                      vehicleImage(selected.slug, selected.name)
                    }
                    alt={`${selected.name} available for one-way booking`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain drop-shadow-[0_28px_28px_rgba(0,0,0,0.18)]"
                    priority={false}
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="absolute bottom-4 left-4 hidden items-center gap-2 border border-black/10 bg-white/90 px-2.5 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.13em] text-muted-foreground backdrop-blur-sm md:bottom-5 md:left-5 md:flex">
              <MoveHorizontal className="size-3" aria-hidden="true" />
              Drag to look around
            </div>

            <span className="absolute right-4 top-4 border border-black/10 bg-white px-2.5 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.13em] text-foreground md:right-5 md:top-5">
              {fleetCategory(selected.slug, selected.name)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
          <Spec
            icon={<Users className="size-4" aria-hidden="true" />}
            label="Seats"
            value={`${selected.seats}`}
          />
          <Spec
            icon={<Briefcase className="size-4" aria-hidden="true" />}
            label="Bags"
            value={`${selected.bags}`}
          />
          <Spec
            icon={<Snowflake className="size-4" aria-hidden="true" />}
            label="AC"
            value={selected.ac ? "Yes" : "No"}
          />
          <Spec
            icon={<ArrowRight className="size-4" aria-hidden="true" />}
            label="Rate"
            value={`${inr(selected.ratePerKm)}/km`}
          />
        </div>
      </div>

      <div>
        <div className="border-t border-border">
          {vehicles.map((vehicle) => {
            const active = vehicle.id === selected.id;
            return (
              <button
                key={vehicle.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectVehicle(vehicle.id)}
                className={cn(
                  "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-border py-4 text-left transition-colors md:py-5",
                  active ? "bg-white pl-4" : "hover:bg-white/70"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative h-11 w-16 shrink-0 transition-all",
                    active ? "bg-background" : "bg-transparent"
                  )}
                >
                  <Image
                    src={
                      vehicle.image ||
                      vehicleImage(vehicle.slug, vehicle.name)
                    }
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain"
                  />
                </span>

                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 shrink-0 bg-brand transition-opacity",
                        active ? "opacity-100" : "opacity-0"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate font-heading text-lg font-semibold tracking-[-0.04em] text-foreground md:text-xl">
                      {vehicle.name}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-[0.7rem] text-muted-foreground">
                    {fleetUseCase(vehicle.slug, vehicle.name)} ·{" "}
                    {vehicle.seats} seats · {vehicle.bags} bags
                  </span>
                </span>

                <span className="flex items-center gap-3 pr-1">
                  <span className="text-right">
                    <span className="block font-heading text-base font-semibold tracking-[-0.03em] text-foreground">
                      {inr(vehicle.ratePerKm)}
                      <span className="text-[0.65rem] font-medium text-muted-foreground">
                        /km
                      </span>
                    </span>
                    <span className="block text-[0.58rem] uppercase tracking-[0.1em] text-muted-foreground">
                      min {vehicle.minKmPerDay} km/day
                    </span>
                  </span>
                  <ArrowUpRight
                    className={cn(
                      "size-4 transition-all",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col gap-4 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Selected vehicle
            </p>
            <p className="mt-1 font-heading text-lg font-semibold tracking-[-0.04em] text-foreground">
              {selected.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Driver allowance {inr(selected.driverBata)}/day · Toll, parking and
              permit extra
            </p>
          </div>
          <Link
            href="/booking"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 bg-[#3D4348] px-5 text-sm font-bold text-white transition-colors hover:bg-brand hover:text-brand-foreground"
          >
            Book this vehicle
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}

function Spec({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white p-3 md:p-4">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[0.58rem] font-bold uppercase tracking-[0.12em]">
          {label}
        </span>
      </div>
      <p className="mt-1.5 font-heading text-base font-semibold tracking-[-0.03em] text-foreground">
        {value}
      </p>
    </div>
  );
}
