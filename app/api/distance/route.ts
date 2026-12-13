import { NextResponse } from "next/server";
import { getDistance } from "@/services/distance";

export async function POST(req: Request) {
  const body = await req.json();
  const { from, to } = body;
  if (!from || !to) return NextResponse.json({ error: "missing" }, { status: 400 });
  const result = await getDistance(from, to);
  return NextResponse.json(result);
}
