import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectSequelize } from "@/lib/db/sequelize";
import { Review } from "@/models/Review";

async function guard() { const s = await auth(); return !!s?.user; }

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectSequelize();
  const reviews = await Review.findAll({ order: [["createdAt", "DESC"]], raw: true });
  return NextResponse.json({ reviews });
}
export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  await connectSequelize();
  const r = await Review.create(body);
  return NextResponse.json({ review: r.toJSON() });
}
export async function PATCH(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { id, _id, ...rest } = body;
  const pk = id || _id;
  await connectSequelize();
  const r = await Review.findByPk(pk);
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await r.update(rest);
  return NextResponse.json({ review: r.toJSON() });
}
export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  await connectSequelize();
  await Review.destroy({ where: { id: searchParams.get("id") } });
  return NextResponse.json({ ok: true });
}
