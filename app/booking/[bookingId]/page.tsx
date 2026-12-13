import { connectSequelize } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";
import { memFind } from "@/lib/db/memory";
import { Vehicle } from "@/models/Vehicle";
import type { Metadata } from "next";

export default async function BookingDetailPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  let booking: any | null = null;
  let vehicle: any | null = null;
  try {
    await connectSequelize();
    booking = await Booking.findOne({ where: { bookingId }, raw: true });
    if (booking?.vehicleId) vehicle = await Vehicle.findByPk(booking.vehicleId, { raw: true });
  } catch {
    booking = memFind(bookingId) as any | null;
  }
  if (!booking) {
    booking = memFind(bookingId) as any | null;
  }

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-heading font-bold">Booking not found</h1>
        <p className="text-muted-foreground mt-2">We couldn&apos;t find booking {bookingId}.</p>
      </div>
    );
  }

  const status = String(booking.status || "pending");
  const steps = ["pending", "confirmed", "assigned", "ongoing", "completed"];
  const idx = steps.indexOf(status);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-heading font-bold mb-2">Booking {bookingId}</h1>
      <p className="text-muted-foreground mb-6">{String((booking.pickup as { name: string })?.name)} → {String((booking.drop as { name: string })?.name)}</p>

      <div className="rounded-2xl border border-border p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          {steps.map((s, i) => (
            <div key={s} className="flex-1 flex items-center">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${i <= idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {i + 1}
              </div>
              {i < steps.length - 1 && <div className={`h-1 flex-1 mx-1 ${i < idx ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>
        <p className="text-sm capitalize">Status: <span className="font-semibold">{status}</span></p>
      </div>

      <div className="rounded-2xl border border-border p-5 space-y-2 text-sm">
        <div className="flex justify-between"><span>Customer</span><span className="font-medium">{String(booking.customerName)}</span></div>
        <div className="flex justify-between"><span>Phone</span><span className="font-medium">{String(booking.phone)}</span></div>
        <div className="flex justify-between"><span>Vehicle</span><span className="font-medium">{vehicle ? String(vehicle.name) : "-"}</span></div>
        <div className="flex justify-between"><span>Distance</span><span className="font-medium">{String(booking.distanceKm)} km</span></div>
        <div className="flex justify-between"><span>Pickup</span><span className="font-medium">{new Date(booking.pickupDateTime as string).toLocaleString()}</span></div>
        <div className="flex justify-between"><span>Total Fare</span><span className="font-bold text-primary">₹{String((booking.fareBreakup as { total: number })?.total)}</span></div>
      </div>
    </div>
  );
}

export const metadata: Metadata = { title: "Booking Status | Empire Drop Taxi" };
