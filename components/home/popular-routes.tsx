"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { destinationImage } from "@/lib/destination-images";
import { fleetVehicleBySlug } from "@/lib/fleet";
import { site } from "@/lib/site";
import type { RouteSummary, VehicleSummary } from "@/lib/types";

const titleCase = (value: string) =>
  String(value)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const roundTo10 = (value: number) => Math.round(value / 10) * 10;

function travelTime(minutes?: number) {
  if (!minutes || minutes <= 0) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours}h${rest ? ` ${rest}m` : ""}` : `${rest}m`;
}

const defaultSedan = fleetVehicleBySlug("sedan");

function sedanEstimate(route: RouteSummary, sedan?: VehicleSummary) {
  if (route.fixedFare && Number(route.fixedFare) > 0) {
    return roundTo10(Number(route.fixedFare));
  }

  const rate = Number(sedan?.ratePerKm ?? defaultSedan?.ratePerKm ?? 15);
  const billedKm = Math.max(
    Number(route.distanceKm) || 0,
    Number(sedan?.minKmPerDay ?? defaultSedan?.minKmPerDay ?? 250)
  );
  const bata = Number(sedan?.driverBata ?? defaultSedan?.driverBata ?? 300);

  return roundTo10(billedKm * rate + bata);
}

function routeImage(route: RouteSummary) {
  const explicit = String(route.image || "").trim();
  return explicit || destinationImage(route.to);
}

function bookingHref(route: RouteSummary) {
  const params = new URLSearchParams({
    trip: "oneway",
    pickup: route.from,
    drop: route.to,
  });
  return `/booking?${params.toString()}`;
}

export function PopularRoutes({
  routes,
  vehicles = [],
}: {
  routes: RouteSummary[];
  vehicles?: VehicleSummary[];
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(0);
  const resumeTimer = useRef<number | null>(null);
  const hoveringRef = useRef(false);
  const touchingRef = useRef(false);

  const items = routes.slice(0, 9);
  const sedan = vehicles.find((vehicle) =>
    `${vehicle.slug} ${vehicle.name}`.toLowerCase().includes("sedan")
  );

  const clearResume = useCallback(() => {
    if (resumeTimer.current) {
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = null;
    }
  }, []);

  const pauseBriefly = useCallback(() => {
    setPaused(true);
    clearResume();
    resumeTimer.current = window.setTimeout(() => {
      resumeTimer.current = null;
      if (!hoveringRef.current && !touchingRef.current) setPaused(false);
    }, 6000);
  }, [clearResume]);

  useEffect(() => () => clearResume(), [clearResume]);

  const getStep = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const card = track.querySelector<HTMLElement>("[data-route-card]");
    if (!card) return track.clientWidth;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
    return card.offsetWidth + gap;
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const step = getStep();
    if (!step) return;
    const maxIndex = Math.max(0, items.length - 1);
    const next = Math.max(0, Math.min(index, maxIndex));
    track.scrollTo({ left: next * step, behavior: "smooth" });
  }, [getStep, items.length]);

  const scrollByCards = useCallback((dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = getStep() || track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  }, [getStep]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const step = getStep();
      if (!step) return;
      const idx = Math.round(track.scrollLeft / step);
      setActive(Math.max(0, Math.min(idx, items.length - 1)));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => track.removeEventListener("scroll", onScroll);
  }, [getStep, items.length]);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const id = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const step = getStep() || track.clientWidth * 0.8;
      const maxScroll = track.scrollWidth - track.clientWidth - 10;
      if (track.scrollLeft >= maxScroll) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused, items.length, getStep]);

  if (!items.length) return null;

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Popular one-way taxi routes",
    itemListElement: items.map((route, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${titleCase(route.from)} to ${titleCase(route.to)} one way taxi`,
      url: `${site.url}/routes/${route.slug}`,
    })),
  }).replace(/</g, "\\u003c");

  return (
    <section aria-labelledby="popular-routes-heading" className="bg-[#F7F7F5] py-16 md:py-24">
      <div className="page-shell">
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-muted-foreground">Popular routes</span>
                <span className="h-px w-10 bg-brand" aria-hidden="true" />
              </div>
              <h2 id="popular-routes-heading" className="mt-4 font-heading text-[clamp(1.9rem,4vw,3.2rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground">
                Popular outstation routes from Tamil Nadu
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground md:text-[0.96rem]">
                Choose a route, check the estimated fare, and book your one-way taxi in minutes.
              </p>
            </div>

            <div className="flex items-center gap-3 md:pb-1">
              <Link
                href="/routes"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-[#8a6a00]"
              >
                View all routes
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div
          className="relative mt-10"
          onMouseEnter={() => { hoveringRef.current = true; clearResume(); setPaused(true); }}
          onMouseLeave={() => { hoveringRef.current = false; setPaused(false); }}
          onFocusCapture={() => { hoveringRef.current = true; clearResume(); setPaused(true); }}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              hoveringRef.current = false;
              if (!touchingRef.current) setPaused(false);
            }
          }}
          onTouchStart={() => { touchingRef.current = true; clearResume(); setPaused(true); }}
          onTouchEnd={() => { touchingRef.current = false; pauseBriefly(); }}
        >
          <div className="mb-5 flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Previous routes"
              onClick={() => { scrollByCards(-1); pauseBriefly(); }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-sm transition hover:border-[#d4b200] hover:bg-[#FFF9DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next routes"
              onClick={() => { scrollByCards(1); pauseBriefly(); }}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-sm transition hover:border-[#d4b200] hover:bg-[#FFF9DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={trackRef}
            className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-2 scroll-smooth"
            aria-label="Popular route cards"
          >
            {items.map((route) => {
              const from = titleCase(route.from);
              const to = titleCase(route.to);
              const price = sedanEstimate(route, sedan);
              const img = routeImage(route);
              const eta = travelTime(Number(route.durationMin));

              return (
                <article
                  key={route.slug}
                  data-route-card
                  className="group min-w-0 w-[88%] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)]"
                >
                  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-[0_8px_24px_-18px_rgba(47,52,55,0.28)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(47,52,55,0.35)]">
                    <Link href={`/routes/${route.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#E9ECEF]">
                      <Image
                        src={img}
                        alt={`${to} destination for ${from} to ${to} taxi route`}
                        fill
                        sizes="(max-width: 640px) 88vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2F3437]/45 via-[#2F3437]/5 to-transparent" aria-hidden="true" />
                      <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.01em] text-foreground shadow-sm">
                        <MapPin className="size-3.5 text-[#9a7600]" aria-hidden="true" />
                        {Number(route.distanceKm) > 0 ? `${Number(route.distanceKm)} km` : "Outstation route"}
                        {eta ? <span className="text-muted-foreground">• {eta}</span> : null}
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        One-way drop taxi
                      </p>

                      <div className="mt-3 flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-heading text-[1.35rem] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground">
                            <Link href={`/routes/${route.slug}`} className="transition-colors hover:text-[#8a6a00]">
                              <span className="block">{from}</span>
                              <span className="mt-1 flex items-center gap-2 text-[1.05rem] font-medium text-muted-foreground">
                                <ArrowRight className="size-4 shrink-0 text-brand" aria-hidden="true" />
                                <span className="truncate text-foreground">{to}</span>
                              </span>
                            </Link>
                          </h3>
                        </div>
                      </div>

                      <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
                        <div>
                          <p className="text-[0.68rem] font-medium text-muted-foreground">Starts from</p>
                          <p className="mt-1 font-heading text-[1.7rem] font-bold leading-none tracking-[-0.03em] text-foreground">
                            ₹{price.toLocaleString("en-IN")}
                          </p>
                          <p className="mt-1.5 text-[0.68rem] text-muted-foreground">Sedan estimate, incl. driver allowance</p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        <Link
                          href={bookingHref(route)}
                          className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand px-4 text-sm font-bold text-[#2F3437] transition-colors hover:bg-[#f5b800] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                          Book Now
                        </Link>
                        <Link
                          href={`/routes/${route.slug}`}
                          aria-label={`View ${from} to ${to} route details`}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-white text-foreground transition-colors hover:border-[#d4b200] hover:bg-[#FFF9DB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                        >
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-center gap-2" aria-label="Route carousel position">
            {items.map((route, i) => (
              <button
                key={route.slug}
                type="button"
                aria-label={`Go to route ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => { scrollToIndex(i); pauseBriefly(); }}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-brand" : "w-2.5 bg-[#D7DADF] hover:bg-[#BFC5CC]"}`}
              />
            ))}
          </div>
        </div>

        <p className="mt-6 text-[0.72rem] leading-6 text-muted-foreground">
          Fare shown is a sedan estimate based on route distance and standard tariff. Toll, parking, permit, and night charges (10 PM–6 AM) may apply.
        </p>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </section>
  );
}
