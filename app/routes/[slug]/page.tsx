import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRouteBySlug, getRoutes, getVehicles } from "@/lib/db/data";
import { absoluteUrl } from "@/lib/metadata";
import { site } from "@/lib/site";
import { breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/seo/schema";

function cap(s: string) {
  return String(s || "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function titleCaseSlug(slug: string) {
  const [from = "", to = ""] = slug.split("-to-");
  return { from: cap(from), to: cap(to) };
}

export async function generateStaticParams() {
  const routes = await getRoutes();
  return routes.map((r: any) => ({ slug: String(r.slug) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const route: any = await getRouteBySlug(slug);
  const names = titleCaseSlug(slug);
  const from = cap(String(route?.from || names.from));
  const to = cap(String(route?.to || names.to));
  const distance = route?.distanceKm ? `${Number(route.distanceKm)} km` : "long-distance";
  const title = route?.metaTitle || `${from} to ${to} One Way Drop Taxi | ${site.name}`;
  const description =
    route?.metaDescription ||
    `Book a one-way drop taxi from ${from} to ${to}. ${route?.distanceKm ? `Approx. ${distance}. ` : ""}Transparent fares, verified drivers, and pay after the trip.`;
  const canonical = route?.canonicalUrl || `/routes/${slug}`;
  const indexable = route?.isIndexable !== false && route?.isActive !== false;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      images: route?.ogImage ? [{ url: route.ogImage }] : [{ url: "/images/editorial/road.jpg", width: 1200, height: 800, alt: `${from} to ${to} taxi route` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [route?.ogImage || "/images/editorial/road.jpg"] },
  };
}

export default async function RouteDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route: any = await getRouteBySlug(slug);
  if (!route) notFound();
  const vehicles = await getVehicles();

  const from = cap(String(route.from));
  const to = cap(String(route.to));
  const distanceKm = Number(route.distanceKm || 0);
  const faqs = [
    { q: `How do I book a ${from} to ${to} taxi?`, a: `Select ${from} as pickup and ${to} as drop on the booking page, choose your vehicle, and send the booking request on WhatsApp. Our team confirms availability and final trip details.` },
    { q: `Is one-way drop taxi available from ${from} to ${to}?`, a: `Yes. Empire Drop Taxi provides one-way drop taxi service from ${from} to ${to}, so you pay for the trip you take.` },
    { q: `What vehicles are available for ${from} to ${to}?`, a: `Available vehicles depend on availability and include options such as Sedan, Toyota Etios, Innova Crysta and Force Urbania.` },
    { q: `Are tolls, parking and permits included?`, a: `Tolls, parking, permit and state entry charges are extra when applicable. The fare estimate is shown before you confirm the booking request.` },
  ];

  const indexable = route.isIndexable !== false && route.isActive !== false;
  const canonical = route.canonicalUrl || `/routes/${slug}`;

  return (
    <div className="container mx-auto px-4 py-10">
      {route.seoSchemaEnabled !== false && (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([{ name: "Home", item: "/" }, { name: "Routes", item: "/routes" }, { name: `${from} to ${to}`, item: canonical }])) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema({ name: `${from} to ${to} One Way Drop Taxi`, description: route.metaDescription || `One-way taxi service from ${from} to ${to}.`, url: canonical, areaServed: [from, to, "Tamil Nadu"] })) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }} />
        </>
      )}

      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link> <span aria-hidden="true">/</span> <Link href="/routes" className="hover:text-foreground">Routes</Link> <span aria-hidden="true">/</span> <span className="text-foreground">{from} to {to}</span>
      </nav>

      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">One-way drop taxi route</p>
      <h1 className="mt-3 text-4xl font-heading font-bold">{from} to {to} One Way Drop Taxi</h1>
      <p className="mt-4 max-w-3xl text-muted-foreground">
        {route.seoContent || `Book a reliable one-way taxi from ${from} to ${to} with Empire Drop Taxi. We offer transparent distance-based fares, verified drivers, clean vehicles, and customer support before pickup. Share your pickup location and travel time, and our team will confirm the booking on WhatsApp.`}
      </p>
      {!indexable && <p className="mt-3 text-sm text-amber-700">This page is currently marked as noindex in admin settings.</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <span className="rounded-xl bg-muted px-4 py-2 text-sm font-medium">{distanceKm} km approx.</span>
        <span className="rounded-xl bg-muted px-4 py-2 text-sm font-medium">One-way & round trip</span>
        <span className="rounded-xl bg-muted px-4 py-2 text-sm font-medium">Pay after trip</span>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="text-xl font-semibold">Route details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Pickup</dt><dd className="font-medium">{from}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Drop</dt><dd className="font-medium">{to}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Approx. distance</dt><dd className="font-medium">{distanceKm} km</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Booking</dt><dd className="font-medium">WhatsApp confirmation by team</dd></div>
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">Tolls, parking, permit and state entry charges are extra when applicable. Final trip confirmation is shared by Empire Drop Taxi.</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="text-xl font-semibold">Available vehicles & tariffs</h2>
          <p className="mt-2 text-sm text-muted-foreground">Rates are managed in admin and used for fare estimates.</p>
          <div className="mt-4 space-y-3">
            {(vehicles as any[]).map((v) => (
              <div key={String(v.id || v.slug)} className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3 text-sm">
                <div>
                  <div className="font-medium">{v.name}</div>
                  <div className="text-muted-foreground">{v.seats} seats • {v.bags} bags • AC</div>
                </div>
                <div className="font-semibold">₹{Number(v.ratePerKm)}/km</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-10 rounded-2xl border border-border bg-white p-6">
        <h2 className="text-xl font-semibold">Why book this route with Empire Drop Taxi</h2>
        <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <li>One-way fare focus — no forced return charge.</li>
          <li>Verified drivers and AC vehicles.</li>
          <li>Transparent fare estimate before booking request.</li>
          <li>WhatsApp and phone support from Cuddalore team.</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-heading font-semibold">FAQs</h2>
        <div className="mt-4 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-2xl border border-border bg-white p-4">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/booking?pickup=${route.from}&drop=${route.to}`} className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">Book this route</Link>
        <a href={site.whatsappHref} target="_blank" rel="noreferrer noopener" className="rounded-xl border border-border bg-white px-6 py-3 font-semibold">WhatsApp booking</a>
      </div>
    </div>
  );
}
