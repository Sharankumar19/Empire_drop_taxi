import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectSequelize } from "@/lib/db/sequelize";
import { Booking } from "@/models/Booking";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectSequelize();
  const bookings = await Booking.findAll({ order: [["createdAt", "DESC"]], raw: true });
  const header = "bookingId,customerName,phone,tripType,pickup,drop,status,total\n";
  const rows = bookings.map((b: any) => `${b.bookingId},${b.customerName},${b.phone},${b.tripType},"${b.pickup?.name}","${b.drop?.name}",${b.status},${b.fareBreakup?.total}`).join("\n");
  return new NextResponse(header + rows, { headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=bookings.csv" } });
}
