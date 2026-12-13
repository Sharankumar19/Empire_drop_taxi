import { getCityBySlug, getCities, getRoutes } from "@/lib/db/data";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getServiceLocation, locationBookingHref } from "@/lib/locations";
import { site } from "@/lib/site";
import { absoluteUrl } from "@/lib/metadata";
import { breadcrumbSchema, serviceSchema } from "@/lib/seo/schema";

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.map((c: { slug: string }) => ({ slug: String(c.slug) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = (await getCityBySlug(slug)) as any;
  if (!city) return {};

  const name = String(city.name || slug);
  const title = city.metaTitle || `${name} Taxi Service | One-Way Drop Taxi | ${site.name}`;
  const description =
    city.metaDescription ||
    city.description ||
    `Book a one-way drop taxi in ${name}. Transparent distance-based fares, verified drivers and payment after the trip.`;
  const canonical = city.canonicalUrl || `/city/${slug}`;
  const indexable = city.isIndexable !== false && city.isActive !== false;

  return {
    title: { absolute: title },
    description: String(description),
    alternates: { canonical },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description: String(description),
      url: canonical,
      siteName: site.name,
      type: "website",
      images: city.ogImage ? [{ url: city.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: String(description),
      images: city.ogImage ? [city.ogImage] : undefined,
    },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const city = (await getCityBySlug(slug)) as
    | { name?: string; description?: string }
    | null;
  if (!city) notFound();

  const name = String(city.name || slug);
  const routes = (await getRoutes())
    .filter(
      (r: { from?: string; to?: string }) => r.from === slug || r.to === slug
    )
    .slice(0, 12);
  const local = getServiceLocation(slug);

  const canonical = (city as any).canonicalUrl || `/city/${slug}`;
  const indexable = (city as any).isIndexable !== false && (city as any).isActive !== false;
  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      {(city as any).seoSchemaEnabled !== false && (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([{ name: "Home", item: "/" }, { name: "Cities", item: "/cities" }, { name, item: canonical }])) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema({ name: `${name} Taxi Service`, description: String((city as any).metaDescription || city.description || `${name} taxi service`), url: canonical, areaServed: [name, "Tamil Nadu"] })) }} />
        </>
      )}
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link> <span aria-hidden="true">/</span> <Link href="/cities" className="hover:text-foreground">Cities</Link> <span aria-hidden="true">/</span> <span className="text-foreground">{name}</span>
      </nav>
      <h1 className="mb-2 font-heading text-3xl font-bold">
        {name} Drop Taxi
      </h1>
      <p className="mb-6 text-muted-foreground">
        {city.description
          ? String(city.description)
          : `One-way drop taxi services in and around ${name}.`}
      </p>

      {local && (
        <div className="mb-8 flex flex-col gap-3 border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Looking for a local pickup in {name}?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              See pickup areas, popular one-way routes and local FAQs.
            </p>
          </div>
          <Link
            href={`/taxi-service-in-${local.slug}`}
            className="inline-flex shrink-0 items-center gap-2 bg-brand px-4 py-2.5 text-sm font-bold text-brand-foreground transition-colors hover:bg-foreground hover:text-white"
          >
            {name} taxi service
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <h2 className="mb-3 font-heading text-xl font-bold">
        Routes from {name}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map((r: { slug?: string; from?: string; to?: string; distanceKm?: number }) => (
          <Link
            key={String(r.slug)}
            href={`/routes/${r.slug}`}
            className="flex items-center justify-between gap-3 border border-border bg-card p-4 capitalize transition-colors hover:border-[#3D4348]"
          >
            <span>
              {String(r.from)} → {String(r.to)}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {Number(r.distanceKm)} km
            </span>
          </Link>
        ))}
      </div>
      {routes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No published routes yet. You can still book any pickup and drop
          directly.
        </p>
      )}

      <div className="mt-8 border-t border-border pt-6">
        <Link
          href={local ? locationBookingHref(local) : "/booking"}
          className="inline-flex items-center gap-2 bg-brand px-5 py-3 text-sm font-bold text-brand-foreground transition-colors hover:bg-foreground hover:text-white"
        >
          Book a taxi in {name}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
