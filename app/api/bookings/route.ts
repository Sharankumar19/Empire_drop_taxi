import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";
import { Vehicle } from "@/models/Vehicle";
import { Route } from "@/models/Route";
import { bookingSchema } from "@/lib/validation/booking";
import { calcFare } from "@/services/fare";
import { sanitize } from "@/lib/security/sanitize";

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 5) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  let body: unknown;
  try {
    body = sanitize(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;
  if (data.honeypot) {
    return NextResponse.json({ error: "spam" }, { status: 400 });
  }
  const pdt = new Date(data.pickupDateTime);
  if (isNaN(pdt.getTime()) || pdt.getTime() < Date.now() - 60_000) {
    return NextResponse.json({ error: "Pickup time must be in the future" }, { status: 400 });
  }

  await connectSequelize();
  const vehicle = await Vehicle.findByPk(data.vehicleId);
  if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 400 });

  let fixedFare: number | undefined;
  try {
    const route = await Route.findOne({ where: { from: data.pickup.name.toLowerCase().replace(/\s+/g, "-"), to: data.drop.name.toLowerCase().replace(/\s+/g, "-") } });
    if (route?.fixedFare) fixedFare = route.fixedFare;
  } catch {
    // ignore
  }

  const fare = calcFare({
    tripType: data.tripType,
    distanceKm: data.distanceKm,
    durationMin: data.durationMin,
    vehicle: {
      ratePerKm: vehicle.ratePerKm,
      minKmPerDay: vehicle.minKmPerDay,
      driverBata: vehicle.driverBata,
      nightChargePercent: vehicle.nightChargePercent,
    },
    pickupDateTime: pdt,
    returnDate: data.returnDate ? new Date(data.returnDate) : undefined,
    fixedFare,
  });

  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  let count = 0;
  try {
    count = await Booking.count();
  } catch {
    count = Math.floor(Math.random() * 9000) + 1000;
  }
  const seq = String(count + 1).padStart(4, "0");
  const bookingId = `JDT-${yy}${mm}${dd}-${seq}`;

  const booking = await Booking.create({
    bookingId,
    customerName: data.customerName,
    phone: data.phone,
    email: data.email || undefined,
    tripType: data.tripType,
    pickup: data.pickup,
    drop: data.drop,
    pickupDateTime: pdt,
    returnDate: data.returnDate ? new Date(data.returnDate) : undefined,
    distanceKm: data.distanceKm,
    durationMin: data.durationMin || 0,
    vehicleId: vehicle.id,
    fareBreakup: fare,
    notes: data.notes,
    status: "pending",
    source: "web",
  });

  // SMTP/email is intentionally not used for booking flow.

  return NextResponse.json({ bookingId, fare, booking: booking.toJSON() });
}
