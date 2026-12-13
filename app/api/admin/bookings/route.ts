import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectSequelize, getDatabaseDialect } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";
import { Op } from "sequelize";

async function guard() { const s = await auth(); return !!s?.user; }

export async function GET(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");
  await connectSequelize();
  const where: any = {};
  if (status && status !== "all") where.status = status;
  if (q) {
    // PostgreSQL LIKE is case-sensitive; ILIKE keeps the same search behaviour
    // admins get on MySQL.
    const like = getDatabaseDialect() === "postgres" ? Op.iLike : Op.like;
    where[Op.or] = [
      { bookingId: { [like]: `%${q}%` } },
      { phone: { [like]: `%${q}%` } },
      { customerName: { [like]: `%${q}%` } },
    ];
  }
  const bookings = await Booking.findAll({ where, order: [["createdAt", "DESC"]], limit: 200, raw: true });
  return NextResponse.json({ bookings });
}

export async function PATCH(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { bookingId, status, driverId } = body;
  await connectSequelize();
  const b = await Booking.findOne({ where: { bookingId } });
  if (!b) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (status) await b.update({ status });
  if (driverId) await b.update({ driverId });
  return NextResponse.json({ booking: b.toJSON() });
}
