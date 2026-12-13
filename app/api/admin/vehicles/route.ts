import { NextResponse } from "next/server";
import { Op } from "sequelize";
import { connectSequelize } from "@/lib/db/sequelize";
import { Vehicle } from "@/models/Vehicle";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";
import { deleteAdminImage, isManagedUploadUrl } from "@/lib/uploads";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function clean(body: any) {
  const name = String(body?.name ?? "").trim();
  const slug = slugify(String(body?.slug ?? name));
  const seats = Number(body?.seats ?? 0);
  const bags = body?.bags === "" || body?.bags == null ? 0 : Number(body.bags);
  const ac = body?.ac !== false;
  const ratePerKm = Number(body?.ratePerKm ?? 0);
  const minKmPerDay = Number(body?.minKmPerDay ?? 250);
  const driverBata = Number(body?.driverBata ?? 0);
  const nightChargePercent = Number(body?.nightChargePercent ?? 25);
  const image = String(body?.image ?? "").trim();
  const isActive = body?.isActive !== false;
  return { name, slug, seats, bags, ac, ratePerKm, minKmPerDay, driverBata, nightChargePercent, image, isActive };
}

function validate(data: ReturnType<typeof clean>) {
  if (!data.name) return "Vehicle name is required.";
  if (!data.slug) return "Vehicle slug is required.";
  if (!Number.isFinite(data.seats) || data.seats <= 0) return "Seats must be greater than 0.";
  if (!Number.isFinite(data.ratePerKm) || data.ratePerKm <= 0) return "Rate per km must be greater than 0.";
  if (!Number.isFinite(data.minKmPerDay) || data.minKmPerDay < 0) return "Minimum km/day must be 0 or more.";
  if (!Number.isFinite(data.driverBata) || data.driverBata < 0) return "Driver bata must be 0 or more.";
  if (!Number.isFinite(data.nightChargePercent) || data.nightChargePercent < 0) return "Night charge must be 0 or more.";
  return null;
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const vehicles = await Vehicle.findAll({ order: [["ratePerKm", "ASC"], ["name", "ASC"]], raw: true });
  return NextResponse.json({ vehicles });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const existing = await Vehicle.findOne({ where: { [Op.or]: [{ slug: data.slug }, { name: data.name }] } });
  if (existing) return badRequest("A vehicle with the same name or slug already exists.");
  const vehicle = await Vehicle.create(data);
  return NextResponse.json({ vehicle: vehicle.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const pk = body?.id || body?._id;
  if (!pk) return badRequest("Vehicle id is required.");
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const vehicle = await Vehicle.findByPk(pk);
  if (!vehicle) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const duplicate = await Vehicle.findOne({
    where: { id: { [Op.ne]: vehicle.id }, [Op.or]: [{ slug: data.slug }, { name: data.name }] },
  });
  if (duplicate) return badRequest("A vehicle with the same name or slug already exists.");
  const previousImage = String((vehicle as any).image || "").trim();
  await vehicle.update(data);
  if (previousImage && previousImage !== data.image && isManagedUploadUrl(previousImage)) {
    await deleteAdminImage(previousImage);
  }
  return NextResponse.json({ vehicle: vehicle.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Vehicle id is required.");
  await connectSequelize();
  const vehicle = await Vehicle.findByPk(id);
  if (!vehicle) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Soft-delete by deactivation to preserve booking references.
  await vehicle.update({ isActive: false });
  return NextResponse.json({ ok: true, deactivated: true });
}

