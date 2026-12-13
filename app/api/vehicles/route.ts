import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { Vehicle } from "@/models/Vehicle";
import { fallbackVehicles } from "@/lib/data/fallback";
import { sortFleet } from "@/lib/fleet";

export async function GET() {
  try {
    await connectSequelize();
    const v = await Vehicle.findAll({ where: { isActive: true }, raw: true });
    return NextResponse.json({ vehicles: v.length ? sortFleet(v) : fallbackVehicles });
  } catch {
    return NextResponse.json({ vehicles: fallbackVehicles });
  }
}
