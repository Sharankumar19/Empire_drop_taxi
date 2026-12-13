import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Repeat,
  ShieldCheck,
} from "lucide-react";
import { FaqAccordion } from "@/components/common/faq-accordion";
import { AmbientField } from "@/components/motion/ambient-field";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import {
  getServiceLocation,
  locationBookingHref,
  serviceLocations,
} from "@/lib/locations";
import { site, whatsappLink } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return serviceLocations.map((location) => ({ location: location.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ location: string }>;
}): Promise<Metadata> {
  const { location: slug } = await params;
  const location = getServiceLocation(slug);
  if (!location) return {};

  const url = `/taxi-service-in/${location.slug}`;

  return {
    title: { absolute: location.metaTitle },
    description: location.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url,
      siteName: site.name,
      title: location.metaTitle,
      description: location.metaDescription,
      images: [
        {
          url: location.image,
          width: 1600,
          height: 1000,
          alt: location.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: location.metaTitle,
      description: location.metaDescription,
      images: [location.image],
    },
  };
}

const services = [
  {
    icon: CarFront,
    title: "One-way drop",
    body: "Point-to-point outstation travel, billed only for the direction you go.",
    href: "/booking?trip=oneway",
  },
  {
    icon: Repeat,
    title: "Round trip",
    body: "A car and driver for the full itinerary, with a clear daily minimum.",
    href: "/booking?trip=roundtrip",
  },
  {
    icon: Plane,
    title: "Airport transfer",
    body: "Timed pickups for early flights and late arrivals at Chennai or Puducherry.",
    href: "/booking?trip=airport",
  },
  {
    icon: Clock3,
    title: "Local rental",
    body: "Hourly or daily use for meetings, hospital visits, errands and events.",
    href: "/booking?trip=local",
  },
];

export default async function LocalTaxiPage({
  params,
}: {
  params: Promise<{ location: string }>;
}) {
  const { location: slug } = await params;
  const location = getServiceLocation(slug);
  if (!location) notFound();

  const pageUrl = `${site.url}/taxi-service-in/${location.slug}`;
  const bookHref = locationBookingHref(location);
  const nearby = location.nearby
    .map((nearbySlug) => getServiceLocation(nearbySlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TaxiService",
        "@id": `${pageUrl}#service`,
        name: `${site.name} — ${location.name}`,
        description: location.metaDescription,
        url: pageUrl,
        ...(site.phoneDisplay ? { telephone: site.phoneDisplay } : {}),
        areaServed: {
          "@type": "City",
          name: location.name,
          containedInPlace: {
            "@type": "AdministrativeArea",
            name: location.state,
          },
        },
        provider: { "@id": `${site.url}/#taxiservice` },
        serviceType: [
          "One-way drop taxi",
          "Outstation cab",
          "Airport transfer",
          "Local cab rental",
        ],
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: `${site.url}${bookHref}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: site.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: location.h1,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: location.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <>
      {/* ---------- breadcrumb ---------- */}
      <nav aria-label="Breadcrumb" className="border-b border-border bg-white">
        <ol className="page-shell flex items-center gap-2 py-3 text-[0.68rem] font-semibold text-muted-foreground">
          <li>
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-border">
            /
          </li>
          <li>
            <Link
              href="/cities"
              className="transition-colors hover:text-foreground"
            >
              Service areas
            </Link>
          </li>
          <li aria-hidden="true" className="text-border">
            /
          </li>
          <li aria-current="page" className="text-foreground">
            {location.name}
          </li>
        </ol>
      </nav>

      {/* ---------- hero ---------- */}
      <section
        aria-labelledby="local-heading"
        className="relative isolate overflow-hidden border-b border-border bg-background"
      >
        <AmbientField />
        <div className="page-shell relative grid gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow flex items-center gap-3 text-muted-foreground">
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              Local taxi service
            </p>

            <h1
              id="local-heading"
              className="display mt-5 text-[clamp(2.5rem,5.8vw,4.9rem)] text-foreground"
            >
              Taxi service in
              <br />
              {location.name}.
            </h1>

            <p className="mt-3 font-serif text-[clamp(1.3rem,2.4vw,1.8rem)] italic leading-tight text-muted-foreground">
              {location.lede}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={bookHref}
                className="group inline-flex h-12 items-center justify-center gap-2 bg-brand px-5 text-sm font-bold text-brand-foreground transition-colors hover:bg-foreground hover:text-white"
              >
                Book from {location.name}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={whatsappLink(
                  `Hello Empire Drop Taxi, I would like to book a taxi in ${location.name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Ask on WhatsApp
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-[0.72rem] font-semibold text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="size-3.5 text-foreground" aria-hidden="true" />
                {location.district}, {location.state}
              </li>
              <li className="flex items-center gap-2">
                <Clock3 className="size-3.5 text-foreground" aria-hidden="true" />
                24×7 booking desk
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-foreground" aria-hidden="true" />
                Pay after the trip
              </li>
            </ul>
          </div>

          <div className="relative border border-border bg-white p-2.5">
            <div className="relative aspect-[5/4] overflow-hidden bg-muted">
              <Image
                src={location.image}
                alt={location.imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 44vw, 100vw"
                className="object-cover saturate-[0.85]"
              />
            </div>
            <div className="flex items-center justify-between gap-4 px-1.5 pb-1 pt-3 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <span>{location.name} · one-way & outstation</span>
              <span className="text-foreground">Empire</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- intro + pickup areas ---------- */}
      <section className="bg-white py-16 md:py-24">
        <div className="page-shell grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-muted-foreground">At a glance</p>
            <h2 className="display mt-4 text-[clamp(1.9rem,3.6vw,3rem)] text-foreground">
              Local pickups,
              <br />
              clear fares.
            </h2>

            <div className="mt-7 border-t border-border pt-5">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Pickup areas
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {location.pickupAreas.map((area) => (
                  <li
                    key={area}
                    className="border border-border bg-background px-2.5 py-1.5 text-[0.7rem] font-semibold text-muted-foreground"
                  >
                    {area}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Street not listed? Add a landmark when booking or send a pinned
                location on WhatsApp.
              </p>
            </div>

            <div className="mt-7 border-t border-border pt-5">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Travel desk
              </p>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                {site.phoneDisplay && (
                  <a
                    href={site.phoneHref}
                    className="link-line inline-flex w-fit items-center gap-2 font-semibold text-foreground"
                  >
                    <Phone className="size-3.5" aria-hidden="true" />
                    {site.phoneDisplay}
                  </a>
                )}
                <a
                  href={whatsappLink(
                    `Hello Empire Drop Taxi, I need a cab in ${location.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 font-semibold text-foreground"
                >
                  <MessageCircle className="size-3.5" aria-hidden="true" />
                  WhatsApp the travel desk
                </a>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <div className="space-y-4 text-[0.98rem] leading-7 text-muted-foreground md:text-lg md:leading-8">
                {location.intro.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Stagger className="mt-10 border-t border-border">
              {location.coverage.map((item, index) => (
                <StaggerItem key={item.title}>
                  <div className="grid gap-3 border-b border-border py-6 sm:grid-cols-[2.5rem_1fr] sm:gap-5">
                    <span
                      aria-hidden="true"
                      className="font-heading text-[0.68rem] font-bold tracking-[0.14em] text-muted-foreground"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-heading text-lg font-semibold tracking-[-0.035em] text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* ---------- services ---------- */}
      <section className="border-y border-border bg-background py-16 md:py-24">
        <div className="page-shell">
          <Reveal>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-muted-foreground">
                  Available in {location.name}
                </p>
                <h2 className="display mt-4 text-[clamp(2rem,4vw,3.3rem)] text-foreground">
                  Four ways to travel.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-muted-foreground md:pb-1">
                Every option uses the same verified-driver network and the same
                distance-based fare, calculated before you confirm.
              </p>
            </div>
          </Reveal>

          <Stagger className="mt-10 grid border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <StaggerItem key={service.title} className="bg-white">
                  <Link
                    href={service.href}
                    className="group flex h-full flex-col p-6 transition-colors hover:bg-background"
                  >
                    <span className="flex size-10 items-center justify-center border border-border text-foreground transition-colors group-hover:border-[#3D4348] group-hover:bg-brand">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-6 font-heading text-xl font-semibold tracking-[-0.04em] text-foreground">
                      {service.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                      {service.body}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-foreground">
                      Book
                      <ArrowUpRight
                        className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* ---------- routes ---------- */}
      <section className="bg-white py-16 md:py-24">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-muted-foreground">Popular one-way routes</p>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.3rem)] text-foreground">
              From {location.name},
              <br />
              without the return.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
              Distances are approximate one-way road distances. Choose a route
              to prefill the booking form, then compare the fare for each
              vehicle.
            </p>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Tolls, parking and interstate permits are separate and paid at
              actuals.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <ul className="border-t border-border">
              {location.routes.map((route) => (
                <li
                  key={route.to}
                  className="grid gap-3 border-b border-border py-5 sm:grid-cols-[1fr_4.5rem_auto] sm:items-center sm:gap-5"
                >
                  <div>
                    <h3 className="font-heading text-lg font-semibold tracking-[-0.04em] text-foreground">
                      {location.name} → {route.to}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {route.note}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-muted-foreground sm:text-right">
                    ~{route.km} km
                  </p>
                  <Link
                    href={locationBookingHref(location, route)}
                    className="group inline-flex w-fit items-center gap-1.5 border-b border-[#3D4348] pb-0.5 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-foreground"
                  >
                    Book
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ---------- why + FAQ ---------- */}
      <section className="border-t border-border bg-background py-16 md:py-24">
        <div className="page-shell grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-muted-foreground">
              Questions from {location.name}
            </p>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.3rem)] text-foreground">
              The local details,
              <br />
              settled.
            </h2>

            <ul className="mt-7 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
              {[
                "Fare shown before you confirm",
                "Verified drivers and AC vehicles",
                "No advance payment",
                "Support on call and WhatsApp",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 size-3.5 shrink-0 text-foreground"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/rates"
              className="group mt-7 inline-flex items-center gap-2 border-b border-[#3D4348] pb-1 text-sm font-bold text-foreground"
            >
              See the full tariff
              <ArrowUpRight
                className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>

          <Reveal delay={0.06}>
            <FaqAccordion
              items={location.faqs}
              idPrefix={`${location.slug}-faq`}
            />
          </Reveal>
        </div>
      </section>

      {/* ---------- nearby areas ---------- */}
      {nearby.length > 0 && (
        <section className="border-t border-border bg-white py-14 md:py-20">
          <div className="page-shell">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow text-muted-foreground">Nearby</p>
                <h2 className="display mt-3 text-[clamp(1.8rem,3.4vw,2.7rem)] text-foreground">
                  We also serve these towns.
                </h2>
              </div>
              <Link
                href="/cities"
                className="group inline-flex items-center gap-2 text-sm font-bold text-foreground"
              >
                All service areas
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="mt-7 grid border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {nearby.map((area) => (
                <Link
                  key={area.slug}
                  href={`/taxi-service-in/${area.slug}`}
                  className="group flex items-center justify-between gap-4 bg-white p-5 transition-colors hover:bg-background"
                >
                  <span>
                    <span className="block font-heading text-lg font-semibold tracking-[-0.04em] text-foreground">
                      {area.name}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {area.district}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- local CTA ---------- */}
      <section className="bg-[#F7F7F5] py-16 text-foreground md:py-20">
        <div className="page-shell grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow flex items-center gap-3 text-white/55">
              <span className="h-px w-8 bg-brand" aria-hidden="true" />
              Ready when you are
            </p>
            <h2 className="display mt-5 text-[clamp(2.2rem,5vw,4rem)] text-white">
              Your car in {location.name},
              <br />
              your fare up front.
            </h2>
          </div>
          <div className="lg:pb-1">
            <p className="max-w-md text-sm leading-7 text-white/65">
              Tell us where you are going and see the fare before you commit.
              Pay the driver after the trip, by cash or UPI.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={bookHref}
                className="group inline-flex h-12 items-center justify-center gap-2 bg-brand px-5 text-sm font-bold text-brand-foreground transition-colors hover:bg-white"
              >
                Book a drop taxi
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <a
                href={whatsappLink(
                  `Hello Empire Drop Taxi, I would like to book a taxi in ${location.name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
    </>
  );
}
