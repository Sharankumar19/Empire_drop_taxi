import { NextResponse } from "next/server";

interface PhotonFeature {
  properties?: {
    name?: string;
    street?: string;
    locality?: string;
    city?: string;
    district?: string;
    state?: string;
    country?: string;
  };
  geometry?: { coordinates?: [number, number] };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&limit=1&lang=en`,
      { signal: AbortSignal.timeout(8000) }
    );

    if (!response.ok) throw new Error("Reverse geocoding failed");

    const json = (await response.json()) as { features?: PhotonFeature[] };
    const feature = json.features?.[0];
    const properties = feature?.properties;
    const coordinates = feature?.geometry?.coordinates;

    if (!properties || !coordinates) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 });
    }

    const name = [
      properties.name || properties.street,
      properties.locality || properties.district,
      properties.city,
      properties.state,
    ]
      .filter(Boolean)
      .filter((part, index, list) => list.indexOf(part) === index)
      .join(", ");

    return NextResponse.json({
      name: name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      lat: coordinates[1],
      lng: coordinates[0],
    });
  } catch {
    return NextResponse.json(
      { error: "Could not find your location. Please type a city instead." },
      { status: 502 }
    );
  }
}
