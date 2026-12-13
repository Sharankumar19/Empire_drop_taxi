import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { Setting } from "@/models/Setting";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const settings = await Setting.findAll({ raw: true });
  return NextResponse.json({ settings });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const key = String(body?.key ?? "").trim();
  const value = typeof body?.value === "string" ? body.value : JSON.stringify(body?.value ?? "");
  if (!key || key.length > 100) return badRequest("Invalid setting key.");
  if (value.length > 20000) return badRequest("Setting value is too large.");
  await connectSequelize();
  const existing = await Setting.findOne({ where: { key } });
  if (existing) await existing.update({ value });
  else await Setting.create({ key, value });
  return NextResponse.json({ ok: true });
}
