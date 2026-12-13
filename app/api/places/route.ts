import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  if (q.length < 3) return NextResponse.json({ results: [] });
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en`;
    const res = await fetch(url);
    const json = await res.json();
    const results = (json.features || []).map((f: { properties: { name?: string; city?: string; state?: string; country?: string }; geometry: { coordinates: [number, number] } }) => ({
      name: [f.properties.name, f.properties.city, f.properties.state].filter(Boolean).join(", "),
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0],
    }));
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
