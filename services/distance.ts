export interface DistanceResult {
  distanceKm: number;
  durationMin: number;
  source: string;
}

export async function getDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Promise<DistanceResult> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    const json = await res.json();
    if (json?.routes?.[0]) {
      return {
        distanceKm: Math.round((json.routes[0].distance / 1000) * 10) / 10,
        durationMin: Math.round(json.routes[0].duration / 60),
        source: "osrm",
      };
    }
  } catch {
    // fall through
  }
  // fallback haversine * 1.3
  const R = 6371;
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) * Math.cos((to.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const km = R * c * 1.3;
  return { distanceKm: Math.round(km * 10) / 10, durationMin: Math.round((km / 50) * 60), source: "haversine" };
}
