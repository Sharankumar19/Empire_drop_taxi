import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectSequelize } from "@/lib/db/sequelize";
import { Driver } from "@/models/Driver";

async function guard() { const s = await auth(); return !!s?.user; }

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectSequelize();
  const drivers = await Driver.findAll({ order: [["name", "ASC"]], raw: true });
  return NextResponse.json({ drivers });
}
export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  await connectSequelize();
  const d = await Driver.create(body);
  return NextResponse.json({ driver: d.toJSON() });
}
export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { id, _id, ...rest } = body;
  const pk = id || _id;
  await connectSequelize();
  const d = await Driver.findByPk(pk);
  if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await d.update(rest);
  return NextResponse.json({ driver: d.toJSON() });
}
export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  await connectSequelize();
  await Driver.destroy({ where: { id: searchParams.get("id") } });
  return NextResponse.json({ ok: true });
}
