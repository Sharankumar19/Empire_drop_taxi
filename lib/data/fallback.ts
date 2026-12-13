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
