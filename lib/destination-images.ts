const DESTINATION_IMAGES: Record<string, string> = {
  chennai: "/images/destinations/chennai.jpg",
  madurai: "/images/destinations/madurai.jpg",
  trichy: "/images/destinations/trichy.jpg",
  tiruchirappalli: "/images/destinations/trichy.jpg",
  coimbatore: "/images/destinations/coimbatore.jpg",
  ooty: "/images/destinations/ooty.jpg",
  udhagamandalam: "/images/destinations/ooty.jpg",
  pondicherry: "/images/destinations/pondicherry.jpg",
  puducherry: "/images/destinations/pondicherry.jpg",
  bangalore: "/images/destinations/bangalore.jpg",
  bengaluru: "/images/destinations/bangalore.jpg",
  kodaikanal: "/images/destinations/kodaikanal.jpg",
};

const FALLBACK_IMAGE = "/images/editorial/road.jpg";

export function destinationImage(city?: string | null) {
  const key = String(city ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return DESTINATION_IMAGES[key] ?? FALLBACK_IMAGE;
}

function hasDestinationPhoto(city?: string | null) {
  const key = String(city ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return Boolean(DESTINATION_IMAGES[key]);
}
