import { getRoutes } from "@/lib/db/data";
import Link from "next/link";
import type { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "Routes | One-way Taxi Routes from Cuddalore & Neyveli | Empire",
  description:
    "View popular one-way taxi routes from Cuddalore, Neyveli and other Tamil Nadu locations. Get distance-based fare estimates for sedan and other vehicles.",
});

export default async function RoutesPage() {
  const routes = await getRoutes();
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-heading font-bold mb-6">All routes</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map((r: Record<string, unknown>) => (
          <Link key={String(r.slug)} href={`/routes/${r.slug}`} className="rounded-2xl border border-border bg-card p-4 hover:shadow-md hover:border-primary/40 transition-all">
            <div className="font-semibold capitalize">{String(r.from)} → {String(r.to)}</div>
            <div className="text-xs text-muted-foreground mt-1">{Number(r.distanceKm)} km</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
