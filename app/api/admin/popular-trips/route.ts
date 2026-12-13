import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { PopularTrip } from "@/models/PopularTrip";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";
import { deleteAdminImage, isManagedUploadUrl } from "@/lib/uploads";

function clean(body: any) {
  const fromCity = String(body?.fromCity ?? "").trim();
  const toCity = String(body?.toCity ?? "").trim();
  const price = Number(body?.price ?? 0);
  const vehicleImage = String(body?.vehicleImage ?? "").trim();
  const isActive = body?.isActive !== false;
  const displayOrderRaw = body?.displayOrder;
  const displayOrder = displayOrderRaw === "" || displayOrderRaw == null ? 0 : Number(displayOrderRaw);
  return { fromCity, toCity, price, vehicleImage, isActive, displayOrder };
}

function validate(data: ReturnType<typeof clean>) {
  if (!data.fromCity) return "Source city is required.";
  if (!data.toCity) return "Destination city is required.";
  if (data.fromCity.toLowerCase() === data.toCity.toLowerCase()) return "Source and destination cannot be the same.";
  if (!Number.isFinite(data.price) || data.price <= 0) return "Price must be greater than 0.";
  if (!Number.isFinite(data.displayOrder) || data.displayOrder < 0) return "Display order must be 0 or more.";
  if (data.vehicleImage && !data.vehicleImage.startsWith("/") && !/^https?:\/\//i.test(data.vehicleImage)) {
    return "Vehicle image must be a site path (/images/...) or a valid URL.";
  }
  return null;
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const trips = await PopularTrip.findAll({
    order: [["displayOrder", "ASC"], ["createdAt", "DESC"]],
    raw: true,
  });
  return NextResponse.json({ trips });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const trip = await PopularTrip.create(data);
  return NextResponse.json({ trip: trip.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const id = body?.id || body?._id;
  if (!id) return badRequest("Trip id is required.");
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const trip = await PopularTrip.findByPk(id);
  if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const previousImage = String((trip as any).vehicleImage || "").trim();
  await trip.update(data);
  if (previousImage && previousImage !== data.vehicleImage && isManagedUploadUrl(previousImage)) {
    await deleteAdminImage(previousImage);
  }
  return NextResponse.json({ trip: trip.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Trip id is required.");
  await connectSequelize();
  const trip = await PopularTrip.findByPk(id);
  const previousImage = String((trip as any)?.vehicleImage || "").trim();
  await PopularTrip.destroy({ where: { id } });
  if (previousImage && isManagedUploadUrl(previousImage)) {
    await deleteAdminImage(previousImage);
  }
  return NextResponse.json({ ok: true });
}
