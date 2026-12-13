/**
 * Single source of truth for the Empire Drop Taxi fleet.
 *
 * Prices are base per-kilometre rates. The minimum-kilometres-per-day,
 * driver allowance and night-charge values are preserved from the existing
 * fare logic and are applied by `services/fare.ts`.
 *
 * Seed data, public fallbacks, the booking flow and the tariff page all read
 * from this file. Update a rate here and the whole site follows.
 */
export interface FleetVehicleConfig {
  name: string;
  slug: string;
  seats: number;
  bags: number;
  ac: boolean;
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  nightChargePercent: number;
  image: string;
  isActive: boolean;
}

export const fleetVehicles: FleetVehicleConfig[] = [
  {
    name: "Sedan (Swift Dzire)",
    slug: "sedan",
    seats: 4,
    bags: 3,
    ac: true,
    ratePerKm: 15,
    minKmPerDay: 250,
    driverBata: 300,
    nightChargePercent: 25,
    image: "/images/fleet/swift-dzire.png",
    isActive: true,
  },
  {
    name: "Toyota Etios",
    slug: "toyota-etios",
    seats: 4,
    bags: 3,
    ac: true,
    ratePerKm: 15,
    minKmPerDay: 250,
    driverBata: 300,
    nightChargePercent: 25,
    image: "/images/fleet/toyota-etios.png",
    isActive: true,
  },
  {
    name: "Innova Crysta",
    slug: "innova-crysta",
    seats: 7,
    bags: 6,
    ac: true,
    ratePerKm: 22,
    minKmPerDay: 300,
    driverBata: 500,
    nightChargePercent: 25,
    image: "/images/fleet/innova-crysta.png",
    isActive: true,
  },
  {
    name: "Force Urbania",
    slug: "force-urbania",
    seats: 12,
    bags: 10,
    ac: true,
    ratePerKm: 35,
    minKmPerDay: 300,
    driverBata: 600,
    nightChargePercent: 25,
    image: "/images/fleet/force-urbania.png",
    isActive: true,
  },
];

export const fleetSlugs = fleetVehicles.map((vehicle) => vehicle.slug);

export function fleetVehicleBySlug(slug?: string | null) {
  const key = String(slug ?? "").toLowerCase();
  return fleetVehicles.find((vehicle) => vehicle.slug === key) ?? null;
}

/**
 * Sort vehicles into the canonical fleet order (cheapest/smallest first).
 * Database rows have no guaranteed order, so every surface uses this helper.
 */
export function sortFleet<T extends { slug?: string | null }>(vehicles: T[]): T[] {
  const rank = new Map(fleetSlugs.map((slug, index) => [slug, index]));
  return [...vehicles].sort(
    (a, b) =>
      (rank.get(String(a.slug ?? "").toLowerCase()) ?? Number.MAX_SAFE_INTEGER) -
      (rank.get(String(b.slug ?? "").toLowerCase()) ?? Number.MAX_SAFE_INTEGER)
  );
}
