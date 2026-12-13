import { NextResponse } from "next/server";
import { getHeroBanners } from "@/lib/db/data";

export async function GET() {
  const banners = await getHeroBanners();
  return NextResponse.json({ banners });
}
