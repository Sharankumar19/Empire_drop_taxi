import { fleetVehicles } from "@/lib/fleet";

// Derived from the central fleet configuration so fallback pricing can never
// drift away from the seeded / public fleet.
export const fallbackVehicles = fleetVehicles.map((vehicle, index) => ({
  ...vehicle,
  _id: `v${index + 1}`,
}));

export const fallbackCities = [
  { name: "Chennai", slug: "chennai", state: "Tamil Nadu" },
  { name: "Madurai", slug: "madurai", state: "Tamil Nadu" },
  { name: "Coimbatore", slug: "coimbatore", state: "Tamil Nadu" },
  { name: "Trichy", slug: "trichy", state: "Tamil Nadu" },
  { name: "Salem", slug: "salem", state: "Tamil Nadu" },
  { name: "Bangalore", slug: "bangalore", state: "Karnataka" },
  { name: "Pondicherry", slug: "pondicherry", state: "Puducherry" },
  { name: "Kochi", slug: "kochi", state: "Kerala" },
  { name: "Tirupati", slug: "tirupati", state: "Andhra Pradesh" },
  { name: "Ooty", slug: "ooty", state: "Tamil Nadu" },
];

export const fallbackRoutes = [
  { from: "chennai", to: "madurai", slug: "chennai-to-madurai", distanceKm: 460, durationMin: 480 },
  { from: "chennai", to: "coimbatore", slug: "chennai-to-coimbatore", distanceKm: 510, durationMin: 520 },
  { from: "chennai", to: "trichy", slug: "chennai-to-trichy", distanceKm: 330, durationMin: 340 },
  { from: "chennai", to: "bangalore", slug: "chennai-to-bangalore", distanceKm: 350, durationMin: 360 },
  { from: "madurai", to: "coimbatore", slug: "madurai-to-coimbatore", distanceKm: 210, durationMin: 230 },
  { from: "coimbatore", to: "ooty", slug: "coimbatore-to-ooty", distanceKm: 85, durationMin: 120 },
  { from: "chennai", to: "pondicherry", slug: "chennai-to-pondicherry", distanceKm: 150, durationMin: 160 },
];

export const fallbackReviews = [
  { name: "Karthik R.", city: "Chennai", rating: 5, text: "Driver was on time, clean car, paid only one way. Great service!" },
  { name: "Priya S.", city: "Madurai", rating: 5, text: "Booked Chennai to Madurai drop. Fare was fair and no hidden charges." },
  { name: "Arun M.", city: "Coimbatore", rating: 4, text: "Good experience, Innova Crysta was comfortable." },
];

export const fallbackPopularTrips = [
  {
    id: "seed-popular-chennai-pondicherry",
    fromCity: "Chennai",
    toCity: "Pondicherry",
    price: 2710,
    vehicleImage: "/images/fleet/swift-dzire.png",
    isActive: true,
    displayOrder: 1,
  },
];

// Used when the database is empty or unreachable so the hero carousel never
// collapses into the plain gradient. Every path points at an existing asset in
// public/images/destinations.
export const fallbackHeroBanners = [
  {
    id: "fallback-hero-chennai-egmore",
    title: "CHENNAI TO ANY DESTINATION",
    subtitle: "Explore Chennai with comfortable and reliable taxi services from Egmore and city landmarks.",
    desktopImage: "/images/destinations/chennai-egmore.jpg",
    buttonText: "Book Now",
    buttonLink: "/booking",
    displayOrder: 0,
    isActive: true,
  },
  {
    id: "fallback-hero-pondicherry",
    title: "DISCOVER PONDICHERRY",
    subtitle: "Experience the beauty of Auroville and Pondicherry with safe, on-time cab rides.",
    desktopImage: "/images/destinations/auroville-matrimandir.jpg",
    buttonText: "Book Now",
    buttonLink: "/booking",
    displayOrder: 1,
    isActive: true,
  },
  {
    id: "fallback-hero-neyveli",
    title: "TRAVEL TO NEYVELI",
    subtitle: "Easy and comfortable taxi services to Neyveli and NLC.",
    desktopImage: "/images/destinations/neyveli-nlc.jpg",
    buttonText: "Book Now",
    buttonLink: "/booking",
    displayOrder: 2,
    isActive: true,
  },
  {
    id: "fallback-hero-white-town",
    title: "WHITE TOWN & PROMENADE BEACH",
    subtitle: "Enjoy smooth one-way cab rides to Pondicherry's iconic coastal streets.",
    desktopImage: "/images/destinations/pondicherry-white-town.jpg",
    buttonText: "Book Now",
    buttonLink: "/booking",
    displayOrder: 3,
    isActive: true,
  },
  {
    id: "fallback-hero-chennai",
    title: "CHENNAI CITY LANDMARK RIDES",
    subtitle: "Book trusted outstation and city taxi services across Tamil Nadu.",
    desktopImage: "/images/destinations/chennai.jpg",
    buttonText: "Book Now",
    buttonLink: "/booking",
    displayOrder: 4,
    isActive: true,
  },
];
