"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Phone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookingWidget } from "@/components/booking/booking-widget";
import { site } from "@/lib/site";
import type { HeroBannerSummary } from "@/lib/types";

interface RouteLink {
  slug: string;
  from: string;
  to: string;
}

const trust = ["One-way pricing", "Verified drivers", "Pay after the trip", "24×7 bookings"];
const titleCase = (value: string) => String(value).replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_MS = 5000;
const FALLBACK_BANNER_IMAGE = "/images/destinations/chennai.jpg";

/**
 * Banner records may come from the database or the admin panel. Normalise
 * filesystem-style references (`public/images/...`) into the public URL format
 * Next.js expects (`/images/...`).
 */
function normaliseImageSrc(value?: string) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//")) return raw;
  let path = raw.replace(/\\/g, "/");
  const publicIndex = path.lastIndexOf("/public/");
  if (publicIndex >= 0) path = path.slice(publicIndex + "/public/".length);
  else if (path.startsWith("public/")) path = path.slice("public/".length);
  return path.startsWith("/") ? path : `/${path}`;
}

function HeroBannerImage({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setFailed(false);
  }, [src]);

  if (!currentSrc || failed) {
    return <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(120deg,#F7F7F5_0%,#F0F1F2_45%,#FFF6D6_100%)]" />;
  }

  return (
    <Image
      src={currentSrc}
      alt={alt}
      fill
      priority={priority}
      sizes="100vw"
      className="object-cover object-center"
      onError={() => {
        if (currentSrc !== FALLBACK_BANNER_IMAGE) setCurrentSrc(FALLBACK_BANNER_IMAGE);
        else setFailed(true);
      }}
    />
  );
}

function safeHref(value?: string) {
  const v = String(value || "").trim();
  if (!v) return "/booking";
  if (v.startsWith("/") || /^https?:\/\//i.test(v)) return v;
  return "/booking";
}

export function Hero({ routes = [], banners = [] }: { routes?: RouteLink[]; banners?: HeroBannerSummary[] }) {
  const quickRoutes = routes.slice(0, 4);
  const reduce = useReducedMotion();
  const slides = banners
    .filter((b) => b && b.isActive !== false)
    .map((b) => ({
      ...b,
      desktopImage: normaliseImageSrc(b.desktopImage),
      mobileImage: normaliseImageSrc(b.mobileImage),
    }))
    .filter((b) => b.desktopImage);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const resumeTimer = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const hasSlides = slides.length > 0;
  const safeIndex = hasSlides ? index % slides.length : 0;
  const slide = hasSlides ? slides[safeIndex] : null;
  const hoveringRef = useRef(false);
  const focusWithinRef = useRef(false);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimer.current) {
      window.clearTimeout(resumeTimer.current);
      resumeTimer.current = null;
    }
  }, []);

  const syncPaused = useCallback(() => {
    setPaused(hoveringRef.current || focusWithinRef.current);
  }, []);

  const goTo = useCallback((nextIndex: number, dir: number) => {
    if (!hasSlides) return;
    setDirection(dir);
    setIndex((nextIndex + slides.length) % slides.length);
  }, [hasSlides, slides.length]);

  const next = useCallback(() => goTo(safeIndex + 1, 1), [goTo, safeIndex]);
  const prev = useCallback(() => goTo(safeIndex - 1, -1), [goTo, safeIndex]);

  const pauseBriefly = useCallback(() => {
    setPaused(true);
    clearResumeTimer();
    resumeTimer.current = window.setTimeout(() => {
      resumeTimer.current = null;
      if (!hoveringRef.current && !focusWithinRef.current) setPaused(false);
    }, 7000);
  }, [clearResumeTimer]);

  useEffect(() => () => { clearResumeTimer(); }, [clearResumeTimer]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % slides.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [paused, slides.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    clearResumeTimer();
    setPaused(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    const end = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    if (start == null || end == null) { pauseBriefly(); return; }
    const delta = start - end;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goTo(safeIndex + 1, 1);
      else goTo(safeIndex - 1, -1);
    }
    pauseBriefly();
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-white text-foreground lg:min-h-[640px] lg:bg-[#3D4348] lg:text-white xl:min-h-[700px]"
      onMouseEnter={() => {
        if (!hasSlides) return;
        hoveringRef.current = true;
        clearResumeTimer();
        setPaused(true);
      }}
      onMouseLeave={() => {
        if (!hasSlides) return;
        hoveringRef.current = false;
        if (!focusWithinRef.current) {
          clearResumeTimer();
          setPaused(false);
        }
      }}
      onFocusCapture={() => {
        if (!hasSlides) return;
        focusWithinRef.current = true;
        clearResumeTimer();
        setPaused(true);
      }}
      onBlurCapture={(e) => {
        if (!hasSlides) return;
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          focusWithinRef.current = false;
          if (!hoveringRef.current) {
            clearResumeTimer();
            setPaused(false);
          }
        }
      }}
      onTouchStart={hasSlides ? onTouchStart : undefined}
      onTouchEnd={hasSlides ? onTouchEnd : undefined}
    >
      {/* Image area: visible block on mobile/tablet, absolute background on desktop */}
      <div className="relative h-[56svh] min-h-[430px] max-h-[520px] w-full overflow-hidden bg-[#E9ECEF] sm:h-auto sm:min-h-[500px] sm:max-h-[560px] md:min-h-[540px] lg:absolute lg:inset-0 lg:h-auto lg:max-h-none lg:min-h-0">
        {slide ? (
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={slide.id || `${slide.desktopImage}-${safeIndex}`}
              custom={direction}
              initial={reduce ? { opacity: 1 } : { x: direction > 0 ? "100%" : "-100%", opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? { opacity: 1 } : { x: direction > 0 ? "-100%" : "100%", opacity: 0.6 }}
              transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              {/* Desktop image (also used on mobile when no mobile variant exists) */}
              <div className={`absolute inset-0 ${slide.mobileImage ? "hidden lg:block" : ""}`}>
                <HeroBannerImage src={slide.desktopImage} alt={slide.title} priority={safeIndex === 0} />
              </div>
              {/* Mobile image */}
              {slide.mobileImage ? (
                <div className="absolute inset-0 lg:hidden">
                  <HeroBannerImage src={slide.mobileImage} alt={slide.title} priority={safeIndex === 0} />
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(120deg,#F7F7F5_0%,#F0F1F2_45%,#FFF6D6_100%)]" />
        )}
        {/* Mobile: light gradient only at bottom for controls readability */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#2F3437]/55 to-transparent lg:hidden" />
        {/* Desktop overlays */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(100deg,rgba(47,52,55,0.82)_0%,rgba(47,52,55,0.62)_38%,rgba(47,52,55,0.28)_100%)] lg:block" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#2F3437]/45 via-transparent to-[#2F3437]/10 lg:block" />

        {/* Mobile controls over image */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 z-20 flex items-center justify-between px-4 lg:hidden">
            <div className="flex items-center gap-2" aria-label="Slide navigation">
              {slides.map((s, i) => (
                <button
                  key={s.id || `m-${i}`}
                  type="button"
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === safeIndex ? "true" : undefined}
                  onClick={() => { goTo(i, i > safeIndex ? 1 : -1); pauseBriefly(); }}
                  className={`h-2.5 rounded-full transition-all ${i === safeIndex ? "w-8 bg-brand" : "w-2.5 bg-white/50 hover:bg-white/75"}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous slide" onClick={() => { prev(); pauseBriefly(); }} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#3D4348]/40 text-white backdrop-blur-sm">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" aria-label="Next slide" onClick={() => { next(); pauseBriefly(); }} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#3D4348]/40 text-white backdrop-blur-sm">
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="page-shell relative grid gap-8 py-10 md:py-14 lg:min-h-[640px] lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-10 lg:py-20 xl:min-h-[700px] xl:gap-16">
        <div className="max-w-2xl pb-2 lg:pb-8">
          <p className="eyebrow flex items-center gap-3 text-muted-foreground lg:text-white/80">
            <span className="h-px w-8 bg-brand" aria-hidden="true" />
            {slide ? "Empire Drop Taxi" : "One-way outstation cabs"}
          </p>

          <div className="mt-5 min-h-[10.5rem] sm:min-h-[11.5rem] lg:min-h-[13rem]">
            {slide ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.id || slide.title + safeIndex}
                  initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 1 } : { opacity: 0, y: -12 }}
                  transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                >
                  <h1 id="hero-heading" className="font-heading text-[clamp(2rem,5.4vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-foreground uppercase lg:text-white">
                    {slide.title}
                  </h1>
                  {slide.subtitle ? (
                    <p className="mt-5 max-w-xl text-[0.98rem] leading-7 text-muted-foreground lg:text-white/85 md:text-lg md:leading-8">
                      {slide.subtitle}
                    </p>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            ) : (
              <div>
                <h1 id="hero-heading" className="font-heading text-[clamp(2rem,5.4vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-foreground uppercase lg:text-white">
                  Reliable One-Way Drop Taxi
                </h1>
                <p className="mt-5 max-w-xl text-[0.98rem] leading-7 text-muted-foreground md:text-lg md:leading-8 lg:text-white/85">
                  Comfortable intercity taxi service across Tamil Nadu and South India. Clear fares, verified drivers, and payment after your trip.
                </p>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={safeHref(slide?.buttonLink)}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-brand px-7 text-sm font-bold text-brand-foreground transition-colors hover:bg-[#f5b800]"
            >
              {slide?.buttonText?.trim() || "Book Now"}
            </Link>
            <a
              href={site.phoneHref || "tel:"}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted lg:border-white/25 lg:bg-white/10 lg:text-white lg:hover:bg-white/15"
            >
              <Phone className="size-4 text-brand" aria-hidden="true" />
              {site.phoneDisplay || "Call us"}
            </a>
          </div>

          <ul className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-5 sm:grid-cols-4 lg:border-white/20">
            {trust.map((item) => (
              <li key={item} className="flex items-start gap-2 text-[0.72rem] font-semibold leading-4 text-muted-foreground lg:text-white/80">
                <Check className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          {slides.length > 1 && (
            <div className="mt-8 hidden items-center gap-4 lg:flex">
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous slide" onClick={() => { prev(); pauseBriefly(); }} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#3D4348]/25 text-white backdrop-blur-sm transition hover:bg-[#3D4348]/45">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" aria-label="Next slide" onClick={() => { next(); pauseBriefly(); }} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#3D4348]/25 text-white backdrop-blur-sm transition hover:bg-[#3D4348]/45">
                  <ChevronRight className="size-5" />
                </button>
              </div>
              <div className="flex items-center gap-2" aria-label="Slide navigation">
                {slides.map((s, i) => (
                  <button
                    key={s.id || i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === safeIndex ? "true" : undefined}
                    onClick={() => { goTo(i, i > safeIndex ? 1 : -1); pauseBriefly(); }}
                    className={`h-2.5 rounded-full transition-all ${i === safeIndex ? "w-8 bg-brand" : "w-2.5 bg-white/40 hover:bg-white/70"}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-full lg:justify-self-end">
          <BookingWidget />
        </div>
      </div>

      {quickRoutes.length > 0 && (
        <div className="page-shell relative border-t border-border py-4 lg:border-white/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-muted-foreground lg:text-white/60">Popular one-way routes</p>
            <ul className="no-scrollbar flex gap-x-5 gap-y-2 overflow-x-auto text-[0.76rem] text-muted-foreground lg:text-white/80">
              {quickRoutes.map((route) => (
                <li key={route.slug} className="shrink-0">
                  <Link href={`/routes/${route.slug}`} className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-brand">
                    {titleCase(route.from)}
                    <ArrowRight className="size-3" aria-hidden="true" />
                    {titleCase(route.to)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
