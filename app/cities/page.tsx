
import Image from "next/image";
import Link from "next/link";
import { getCities } from "@/lib/db/data";
import type { Metadata } from "next";
import { ArrowUpRight, MapPin } from "lucide-react";
import { generatePageMetadata } from "@/lib/metadata";
import { serviceLocations } from "@/lib/locations";


export const metadata: Metadata = {
  ...generatePageMetadata({
    title: "Cities & Service Areas | Empire Drop Taxi",
    description:
      "Explore the cities and towns served by Empire Drop Taxi, including Cuddalore, Neyveli, Panruti, Chidambaram and outstation destinations across Tamil Nadu. Book a one-way drop taxi online.",
  }),
  alternates: { canonical: "/cities" },
  openGraph: {
    ...generatePageMetadata({
      title: "Cities & Service Areas | Empire Drop Taxi",
      description:
        "Explore the cities and towns served by Empire Drop Taxi, including Cuddalore, Neyveli, Panruti, Chidambaram and outstation destinations across Tamil Nadu. Book a one-way drop taxi online.",
    }).openGraph,
    images: [
      {
        url: "/images/editorial/hero.jpg",
        width: 2400,
        height: 1400,
        alt: "A car on an open highway in South India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cities & Service Areas | Empire Drop Taxi",
    description:
      "Explore the cities and towns served by Empire Drop Taxi, including Cuddalore, Neyveli, Panruti, Chidambaram and outstation destinations across Tamil Nadu.",
    images: ["/images/editorial/hero.jpg"],
  },
};

interface City {
  slug: string;
  name: string;
  state: string;
}

const CITY_IMAGES: Record<string, string> = {
  chennai:
    "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900&q=85",
  madurai:
    "https://images.unsplash.com/photo-1548013146-72479768bada?w=900&q=85",
  coimbatore:
    "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900&q=85",
  trichy:
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=85",
  salem:
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=85",
  ooty:
    "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900&q=85",
  kodaikanal:
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&q=85",
  pondicherry:
    "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900&q=85",
};

const getCityImage = (slug: string) =>
  CITY_IMAGES[slug.toLowerCase()] ??
  "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900&q=85";

export default async function CitiesPage() {
  const cities = (await getCities()) as City[];

  return (
    <main className="min-h-screen bg-[#FAFAF8]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#FEC316]">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border-[55px] border-white/15" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="container relative mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-900">
              <MapPin className="h-4 w-4" />
              Our destinations
            </span>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-tight tracking-tight text-gray-950 sm:text-5xl md:text-6xl">
              Wherever life
              <br />
              takes you,
              <br />
              <span className="text-white">we take you there.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-gray-800 md:text-lg">
              Discover the destinations we serve. Choose your city and
              enjoy a comfortable, reliable one-way taxi journey.
            </p>

            <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-gray-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/40">
                {cities.length}
              </span>
              Cities available for booking
            </div>
          </div>
        </div>
      </section>

      {/* Local service areas */}
      <section
        aria-labelledby="local-areas-heading"
        className="border-b border-gray-200 bg-white"
      >
        <div className="container mx-auto max-w-7xl px-5 py-8 md:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2
                id="local-areas-heading"
                className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700"
              >
                Cuddalore &amp; Neyveli service areas
              </h2>
              <p className="mt-1.5 text-sm text-gray-500">
                Dedicated local pages for the towns we serve most often.
              </p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {serviceLocations.map((location) => (
                <li key={location.slug}>
                  <Link
                    href={`/taxi-service-in-${location.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-[#FEC316] hover:bg-[#FFF4CC] hover:text-gray-950"
                  >
                    {location.name}
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cities */}
      <section className="container mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-amber-600">
              Explore destinations
            </p>

            <h2 className="font-heading text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Cities we serve
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500 md:text-base">
              Find your destination and explore convenient taxi services
              for your next journey.
            </p>
          </div>

          <span className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600">
            {cities.length} destinations
          </span>
        </div>

        {cities.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cities.map((city) => (
              <Link
                key={String(city.slug)}
                href={`/city/${city.slug}`}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#FEC316] hover:shadow-xl"
              >
                {/* City image */}
                <div className="relative h-52 overflow-hidden bg-gray-200">
                  <Image
                    src={getCityImage(city.slug)}
                    alt={`${city.name} destination`}
                    fill
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    quality={80}
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-gray-800 backdrop-blur">
                    <MapPin className="h-3 w-3" />
                    Destination
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-heading text-2xl font-bold text-white">
                      {city.name}
                    </h3>
                    <p className="mt-1 text-sm text-white/80">
                      {city.state}
                    </p>
                  </div>
                </div>

                {/* Card footer */}
                <div className="flex items-center justify-between px-5 py-4">
                  <span className="text-sm font-semibold text-gray-800 transition-colors group-hover:text-amber-700">
                    Explore city
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF4CC] text-gray-900 transition-all group-hover:bg-[#FEC316]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
            <MapPin className="mx-auto h-10 w-10 text-gray-300" />
            <h3 className="mt-4 text-lg font-bold text-gray-900">
              No destinations available
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Please check back soon for available cities.
            </p>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-gray-900 p-8 sm:flex-row sm:p-10">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white">
              Ready for your next journey?
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Choose your destination and book your ride with us.
            </p>
          </div>

          <Link
            href="/routes"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#FEC316] px-6 text-sm font-bold text-gray-950 transition-colors hover:bg-[#EFB500]"
          >
            Explore routes
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
