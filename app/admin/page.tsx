import { auth } from "@/auth";
import { connectSequelize, getDatabaseDialect } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";
import { Vehicle } from "@/models/Vehicle";
import { City } from "@/models/City";
import { Route } from "@/models/Route";
import { AdminShell } from "@/components/admin/admin-shell";
import Link from "next/link";

export default async function AdminDashboard() {
  const session = await auth();
  const stats = {
    cities: 0,
    routes: 0,
    activeRoutes: 0,
    vehicles: 0,
    activeTariffs: 0,
    pendingBookings: 0,
  };

  let recent: any[] = [];
  let dbError = false;
  let dbLabel = "the database";

  try {
    await connectSequelize();
    dbLabel = getDatabaseDialect() === "postgres" ? "PostgreSQL" : "MySQL";
    const [cities, routes, activeRoutes, vehicles, activeTariffs, pendingBookings] = await Promise.all([
      City.count(),
      Route.count(),
      Route.count({ where: { isActive: true } }),
      Vehicle.count(),
      Vehicle.count({ where: { isActive: true } }),
      Booking.count({ where: { status: "pending" } }),
    ]);
    stats.cities = cities;
    stats.routes = routes;
    stats.activeRoutes = activeRoutes;
    stats.vehicles = vehicles;
    stats.activeTariffs = activeTariffs;
    stats.pendingBookings = pendingBookings;
    recent = await Booking.findAll({ order: [["createdAt", "DESC"]], limit: 8, raw: true });
  } catch {
    dbError = true;
  }

  const cards = [
    { label: "Total cities", value: stats.cities, href: "/admin/cities" },
    { label: "Total routes", value: stats.routes, href: "/admin/routes" },
    { label: "Active routes", value: stats.activeRoutes, href: "/admin/routes" },
    { label: "Total vehicles", value: stats.vehicles, href: "/admin/vehicles" },
    { label: "Active tariff rates", value: stats.activeTariffs, href: "/admin/rates" },
    { label: "Pending bookings", value: stats.pendingBookings, href: "/admin/bookings" },
  ];

  return (
    <AdminShell
      title="Dashboard"
      description={`Signed in as ${session?.user?.email ?? "admin"}. Live data from ${dbLabel}.`}
    >
      {dbError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load live statistics. Check the database connection.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-border bg-white p-5 transition-colors hover:border-border"
          >
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="mt-2 font-heading text-3xl font-semibold">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-white">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-heading text-lg font-semibold">Recent bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="p-3 font-medium">Booking ID</th>
                <th className="p-3 font-medium">Customer</th>
                <th className="p-3 font-medium">Route</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Fare</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={String(b.id ?? b.bookingId)} className="border-t border-border">
                  <td className="p-3 font-mono text-xs">{String(b.bookingId)}</td>
                  <td className="p-3">{String(b.customerName)}</td>
                  <td className="p-3 capitalize">
                    {String((b.pickup as { name?: string })?.name ?? "")} → {String((b.drop as { name?: string })?.name ?? "")}
                  </td>
                  <td className="p-3 capitalize">{String(b.status)}</td>
                  <td className="p-3 font-medium">₹{String((b.fareBreakup as { total?: number })?.total ?? 0)}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
