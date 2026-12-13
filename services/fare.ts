type TripType = "one-way" | "round-trip" | "airport" | "local";

interface VehicleRate {
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  nightChargePercent: number;
}

export interface FareInput {
  tripType: TripType;
  distanceKm: number;
  durationMin?: number;
  vehicle: VehicleRate;
  pickupDateTime: Date;
  returnDate?: Date;
  fixedFare?: number;
}

export interface FareBreakup {
  base: number;
  bata: number;
  night: number;
  toll: number;
  total: number;
  days?: number;
}

export function isNight(date: Date) {
  const h = date.getHours();
  return h >= 22 || h < 6;
}

export function calcFare(input: FareInput): FareBreakup {
  const { tripType, distanceKm, vehicle, pickupDateTime, returnDate, fixedFare } = input;

  if (fixedFare && fixedFare > 0 && (tripType === "one-way" || tripType === "airport")) {
    const night = isNight(pickupDateTime)
      ? Math.round(fixedFare * (vehicle.nightChargePercent / 100))
      : 0;
    return { base: fixedFare, bata: 0, night, toll: 0, total: fixedFare + night };
  }

  let base = 0;
  let bata = 0;
  let days = 1;

  if (tripType === "round-trip") {
    const start = pickupDateTime.getTime();
    const end = (returnDate || pickupDateTime).getTime();
    const diffDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1);
    days = diffDays;
    const km = days * vehicle.minKmPerDay;
    base = km * vehicle.ratePerKm;
    bata = days * vehicle.driverBata;
  } else if (tripType === "local") {
    const km = Math.max(distanceKm || 0, vehicle.minKmPerDay || 0);
    base = km * vehicle.ratePerKm;
    bata = vehicle.driverBata;
  } else {
    const km = Math.max(distanceKm || 0, vehicle.minKmPerDay || 0);
    base = km * vehicle.ratePerKm;
    bata = vehicle.driverBata;
  }

  let night = 0;
  if (isNight(pickupDateTime)) {
    night = Math.round(base * (vehicle.nightChargePercent / 100));
  }
  const total = base + bata + night;
  return { base, bata, night, toll: 0, total, days };
}
