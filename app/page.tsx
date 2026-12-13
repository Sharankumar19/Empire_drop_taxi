import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { PopularRoutes } from "@/components/home/popular-routes";
import { PopularTrips } from "@/components/home/popular-trips";
import { Fleet } from "@/components/home/fleet";
import { HowItWorks } from "@/components/home/how-it-works";
import { Reviews } from "@/components/home/reviews";
import { LocationMapSection } from "@/components/map/location-map-section";
import { FAQ } from "@/components/home/faq";
import { FinalCTA } from "@/components/home/final-cta";
import { getHeroBanners, getPopularTrips, getReviews, getRoutes, getVehicles } from "@/lib/db/data";
import type { HeroBannerSummary, PopularTripSummary, ReviewSummary, RouteSummary, VehicleSummary } from "@/lib/types";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Empire Drop Taxi — One-way outstation cabs across Tamil Nadu",
  },
  description:
    "Book a one-way drop taxi in Cuddalore, Neyveli and across Tamil Nadu and South India. Transparent fares based only on the distance you travel, verified drivers, and payment after the trip.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Empire Drop Taxi — One-way outstation cabs across Tamil Nadu",
    description:
      "One-way drop taxis with clear fares, verified drivers and no advance payment. Book online or on WhatsApp.",
    url: site.url,
  },
};

export default async function Home() {
  const [routes, vehicles, reviews, popularTrips, heroBanners] = await Promise.all([
    getRoutes(),
    getVehicles(),
    getReviews(),
    getPopularTrips(),
    getHeroBanners(),
  ]);

  const homeRoutes = routes as unknown as RouteSummary[];
  const homeVehicles = vehicles as unknown as VehicleSummary[];
  const homeReviews = reviews as unknown as ReviewSummary[];
  const homePopularTrips = popularTrips as unknown as PopularTripSummary[];
  const homeHeroBanners = heroBanners as unknown as HeroBannerSummary[];

  return (
    <>
      <Hero routes={homeRoutes} banners={homeHeroBanners} />
      <TrustStrip />
      <Fleet vehicles={homeVehicles} />
      <PopularTrips trips={homePopularTrips} />
      <PopularRoutes routes={homeRoutes} vehicles={homeVehicles} />
      <HowItWorks />
      <Reviews reviews={homeReviews} />
      <LocationMapSection />
      <FAQ />
      <FinalCTA />
    </>
  );
}
