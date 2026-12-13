import { NextResponse } from "next/server";
import { Op } from "sequelize";
import { connectSequelize } from "@/lib/db/sequelize";
import { Vehicle } from "@/models/Vehicle";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";
import { deleteAdminImage, isManagedUploadUrl } from "@/lib/uploads";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

// Tariffs are stored on Vehicle records (ratePerKm/minKmPerDay/driverBata/nightChargePercent)
// which are the live source used by booking and fare calculation.
function clean(body: any) {
  const name = String(body?.name ?? "").trim();
  return {
    name,
    slug: slugify(String(body?.slug ?? name)),
    seats: Number(body?.seats ?? 4),
    bags: body?.bags == null || body?.bags === "" ? 2 : Number(body.bags),
    ac: body?.ac !== false,
    image: String(body?.image ?? "").trim(),
    ratePerKm: Number(body?.ratePerKm ?? 0),
    minKmPerDay: Number(body?.minKmPerDay ?? 250),
    driverBata: Number(body?.driverBata ?? 0),
    nightChargePercent: Number(body?.nightChargePercent ?? 25),
    isActive: body?.isActive !== false,
  };
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const rates = await Vehicle.findAll({ order: [["ratePerKm", "ASC"], ["name", "ASC"]], raw: true });
  return NextResponse.json({ rates });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = clean(body);
  if (!data.name) return badRequest("Vehicle name is required.");
  if (!Number.isFinite(data.ratePerKm) || data.ratePerKm <= 0) return badRequest("Rate per km must be greater than 0.");
  await connectSequelize();
  const existing = await Vehicle.findOne({ where: { [Op.or]: [{ slug: data.slug }, { name: data.name }] } });
  if (existing) return badRequest("A tariff/vehicle with the same name or slug already exists.");
  const rate = await Vehicle.create(data);
  return NextResponse.json({ rate: rate.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const id = body?.id || body?._id;
  if (!id) return badRequest("Tariff id is required.");
  const data = clean(body);
  if (!data.name) return badRequest("Vehicle name is required.");
  if (!Number.isFinite(data.ratePerKm) || data.ratePerKm <= 0) return badRequest("Rate per km must be greater than 0.");
  await connectSequelize();
  const rate = await Vehicle.findByPk(id);
  if (!rate) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const dup = await Vehicle.findOne({ where: { id: { [Op.ne]: id }, [Op.or]: [{ slug: data.slug }, { name: data.name }] } });
  if (dup) return badRequest("A tariff/vehicle with the same name or slug already exists.");
  const previousImage = String((rate as any).image || "").trim();
  await rate.update(data);
  if (previousImage && previousImage !== data.image && isManagedUploadUrl(previousImage)) {
    await deleteAdminImage(previousImage);
  }
  return NextResponse.json({ rate: rate.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Tariff id is required.");
  await connectSequelize();
  const rate = await Vehicle.findByPk(id);
  if (!rate) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await rate.update({ isActive: false });
  return NextResponse.json({ ok: true, deactivated: true });
}
