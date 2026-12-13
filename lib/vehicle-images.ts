const FLEET_IMAGES: Record<string, string> = {
  // Current fleet — central slugs.
  sedan: "/images/fleet/swift-dzire.png",
  "swift-dzire": "/images/fleet/swift-dzire.png",
  "toyota-etios": "/images/fleet/toyota-etios.png",
  etios: "/images/fleet/toyota-etios.png",
  "innova-crysta": "/images/fleet/innova-crysta.png",
  "force-urbania": "/images/fleet/force-urbania.png",
  urbania: "/images/fleet/force-urbania.png",

  // Legacy slugs kept so older database rows still render correctly.
  hatchback: "/images/fleet/hatchback.png",
  "suv-6": "/images/fleet/suv.png",
  "muv-7": "/images/fleet/innova.png",
  "tempo-traveller": "/images/fleet/traveller.png",
};

export type FleetCategory =
  | "Hatchback"
  | "Sedan"
  | "SUV"
  | "MUV"
  | "Premium"
  | "Traveller";

export function vehicleImage(slug?: string | null, name?: string | null) {
  const key = String(slug ?? "").toLowerCase();
  const label = String(name ?? "").toLowerCase();
  const search = `${key} ${label}`;

  if (FLEET_IMAGES[key]) return FLEET_IMAGES[key];

  if (/urbania/.test(search)) return FLEET_IMAGES.urbania;
  if (/etios/.test(search)) return FLEET_IMAGES.etios;
  if (/dzire/.test(search)) return FLEET_IMAGES["swift-dzire"];
  if (/crysta|premium/.test(search)) return FLEET_IMAGES["innova-crysta"];
  if (/traveller|traveler|tempo/.test(search))
    return FLEET_IMAGES["tempo-traveller"];
  if (/hatch|swift|tiago|i10/.test(search)) return FLEET_IMAGES.hatchback;
  if (/suv|ertiga|xl6|scorpio|xuv/.test(search)) return FLEET_IMAGES["suv-6"];
  if (/muv|innova|marazzo/.test(search)) return FLEET_IMAGES["muv-7"];

  return FLEET_IMAGES.sedan;
}

export function fleetCategory(
  slug?: string | null,
  name?: string | null
): FleetCategory {
  const s = `${slug ?? ""} ${name ?? ""}`.toLowerCase();

  if (/urbania|traveller|traveler|tempo/.test(s)) return "Traveller";
  if (/crysta|innova|premium/.test(s)) return "Premium";
  if (/dzire|etios|sedan/.test(s)) return "Sedan";
  if (/hatch|swift|tiago|i10/.test(s)) return "Hatchback";
  if (/suv|ertiga|xl6|scorpio|xuv/.test(s)) return "SUV";
  if (/muv|marazzo/.test(s)) return "MUV";

  return "Sedan";
}

/** Short, factual descriptor used in the fleet showcase. */
export function fleetUseCase(slug?: string | null, name?: string | null) {
  const category = fleetCategory(slug, name);

  switch (category) {
    case "Hatchback":
      return "City trips and light luggage";
    case "Sedan":
      return "The everyday outstation choice";
    case "SUV":
      return "Families and extra luggage";
    case "MUV":
      return "Group travel with room to spare";
    case "Premium":
      return "Families and long journeys";
    case "Traveller":
      return "Large groups and airport runs";
  }
}
