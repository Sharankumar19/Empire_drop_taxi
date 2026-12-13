import { NextResponse } from "next/server";
import { Op } from "sequelize";
import { connectSequelize } from "@/lib/db/sequelize";
import { City } from "@/models/City";
import { Route } from "@/models/Route";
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

function clean(body: any) {
  const name = String(body?.name ?? "").trim();
  const slug = slugify(String(body?.slug ?? name));
  const state = String(body?.state ?? "").trim();
  const isActive = body?.isActive !== false;
  const metaTitle = cleanText(body?.metaTitle, 160);
  const metaDescription = cleanText(body?.metaDescription, 320);
  const canonicalUrl = cleanText(body?.canonicalUrl, 500);
  const focusKeyword = cleanText(body?.focusKeyword, 120);
  const seoContent = cleanText(body?.seoContent, 20000);
  const ogImage = cleanText(body?.ogImage, 500);
  const isIndexable = body?.isIndexable !== false;
  const seoSchemaEnabled = body?.seoSchemaEnabled !== false;
  return { name, slug, state, isActive, metaTitle, metaDescription, canonicalUrl, focusKeyword, seoContent, ogImage, isIndexable, seoSchemaEnabled };
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const cities = await City.findAll({ order: [["name", "ASC"]], raw: true });
  return NextResponse.json({ cities });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = clean(body);
  if (!data.name) return badRequest("City name is required.");
  if (!data.slug) return badRequest("City slug is required.");
  if (!data.state) return badRequest("State is required.");

  await connectSequelize();
  const existing = await City.findOne({
    where: { [Op.or]: [{ slug: data.slug }, { name: data.name }] },
  });
  if (existing) return badRequest("A city with the same name or slug already exists.");

  const city = await City.create(data);
  return NextResponse.json({ city: city.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const pk = body?.id || body?._id;
  if (!pk) return badRequest("City id is required.");
  const data = clean(body);
  if (!data.name) return badRequest("City name is required.");
  if (!data.slug) return badRequest("City slug is required.");
  if (!data.state) return badRequest("State is required.");

  await connectSequelize();
  const city = await City.findByPk(pk);
  if (!city) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const duplicate = await City.findOne({
    where: {
      id: { [Op.ne]: city.id },
      [Op.or]: [{ slug: data.slug }, { name: data.name }],
    },
  });
  if (duplicate) return badRequest("A city with the same name or slug already exists.");

  await city.update(data);
  return NextResponse.json({ city: city.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("City id is required.");

  await connectSequelize();
  const city = await City.findByPk(id);
  if (!city) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const routeCount = await Route.count({
    where: { [Op.or]: [{ from: city.slug }, { to: city.slug }] },
  });
  if (routeCount > 0) {
    return badRequest("This city is used by existing routes. Deactivate it instead of deleting.");
  }

  await city.destroy();
  return NextResponse.json({ ok: true });
}

