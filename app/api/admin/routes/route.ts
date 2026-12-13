import { NextResponse } from "next/server";
import { Op } from "sequelize";
import { connectSequelize } from "@/lib/db/sequelize";
import { Route } from "@/models/Route";
import { City } from "@/models/City";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function cleanText(v: unknown, max = 5000) {
  const s = String(v ?? "").trim();
  return s ? s.slice(0, max) : undefined;
}

async function normalize(body: any) {
  const from = slugify(String(body?.from ?? ""));
  const to = slugify(String(body?.to ?? ""));
  const distanceKm = Number(body?.distanceKm ?? 0);
  const durationMin = body?.durationMin === "" || body?.durationMin == null ? undefined : Number(body.durationMin);
  const fixedFare = body?.fixedFare === "" || body?.fixedFare == null ? undefined : Number(body.fixedFare);
  const isActive = body?.isActive !== false;
  const slug = slugify(String(body?.slug ?? `${from}-to-${to}`));
  const metaTitle = cleanText(body?.metaTitle, 160);
  const metaDescription = cleanText(body?.metaDescription, 320);
  const canonicalUrl = cleanText(body?.canonicalUrl, 500);
  const focusKeyword = cleanText(body?.focusKeyword, 120);
  const seoContent = cleanText(body?.seoContent, 20000);
  const ogImage = cleanText(body?.ogImage, 500);
  const isIndexable = body?.isIndexable !== false;
  const seoSchemaEnabled = body?.seoSchemaEnabled !== false;
  return { from, to, distanceKm, durationMin, fixedFare, isActive, slug, metaTitle, metaDescription, canonicalUrl, focusKeyword, seoContent, ogImage, isIndexable, seoSchemaEnabled };
}

async function validateCities(from: string, to: string) {
  if (!from || !to) return "Source and destination cities are required.";
  if (from === to) return "Source and destination cannot be the same.";
  const cities = await City.findAll({ where: { slug: { [Op.in]: [from, to] } }, raw: true });
  const found = new Set(cities.map((c: any) => c.slug));
  if (!found.has(from)) return "Source city must be selected from the cities list.";
  if (!found.has(to)) return "Destination city must be selected from the cities list.";
  return null;
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const routes = await Route.findAll({ order: [["from", "ASC"], ["to", "ASC"]], raw: true });
  return NextResponse.json({ routes });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = await normalize(body);
  if (!Number.isFinite(data.distanceKm) || data.distanceKm <= 0) return badRequest("Distance must be greater than 0.");
  if (data.durationMin != null && (!Number.isFinite(data.durationMin) || data.durationMin < 0)) return badRequest("Duration must be 0 or more.");
  if (data.fixedFare != null && (!Number.isFinite(data.fixedFare) || data.fixedFare < 0)) return badRequest("Fixed fare must be 0 or more.");

  await connectSequelize();
  const cityError = await validateCities(data.from, data.to);
  if (cityError) return badRequest(cityError);

  const existing = await Route.findOne({ where: { [Op.or]: [{ slug: data.slug }, { from: data.from, to: data.to }] } });
  if (existing) return badRequest("This route already exists.");

  const route = await Route.create(data);
  return NextResponse.json({ route: route.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const pk = body?.id || body?._id;
  if (!pk) return badRequest("Route id is required.");
  const data = await normalize(body);
  if (!Number.isFinite(data.distanceKm) || data.distanceKm <= 0) return badRequest("Distance must be greater than 0.");
  if (data.durationMin != null && (!Number.isFinite(data.durationMin) || data.durationMin < 0)) return badRequest("Duration must be 0 or more.");
  if (data.fixedFare != null && (!Number.isFinite(data.fixedFare) || data.fixedFare < 0)) return badRequest("Fixed fare must be 0 or more.");

  await connectSequelize();
  const route = await Route.findByPk(pk);
  if (!route) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const cityError = await validateCities(data.from, data.to);
  if (cityError) return badRequest(cityError);

  const duplicate = await Route.findOne({
    where: {
      id: { [Op.ne]: route.id },
      [Op.or]: [{ slug: data.slug }, { from: data.from, to: data.to }],
    },
  });
  if (duplicate) return badRequest("This route already exists.");

  await route.update(data);
  return NextResponse.json({ route: route.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Route id is required.");
  await connectSequelize();
  await Route.destroy({ where: { id } });
  return NextResponse.json({ ok: true });
}

