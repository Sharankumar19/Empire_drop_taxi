import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";
import { Vehicle } from "@/models/Vehicle";

export async function GET(_req: Request, ctx: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await ctx.params;
  await connectSequelize();
  const booking = await Booking.findOne({ where: { bookingId }, raw: true });
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const vehicle = booking.vehicleId ? await Vehicle.findByPk(booking.vehicleId, { raw: true }) : null;
  return NextResponse.json({ booking, vehicle });
}
