import { NextResponse } from "next/server";
import { connectSequelize } from "@/lib/db/sequelize";
import { HeroBanner } from "@/models/HeroBanner";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";
import { deleteAdminImage, isManagedUploadUrl } from "@/lib/uploads";

function clean(body: any) {
  const title = String(body?.title ?? "").trim();
  const subtitle = String(body?.subtitle ?? "").trim();
  const desktopImage = String(body?.desktopImage ?? "").trim();
  const mobileImage = String(body?.mobileImage ?? "").trim();
  const buttonText = String(body?.buttonText ?? "Book Now").trim() || "Book Now";
  const buttonLink = String(body?.buttonLink ?? "/booking").trim() || "/booking";
  const displayOrderRaw = body?.displayOrder;
  const displayOrder = displayOrderRaw === "" || displayOrderRaw == null ? 0 : Number(displayOrderRaw);
  const isActive = body?.isActive !== false;
  return { title, subtitle, desktopImage, mobileImage, buttonText, buttonLink, displayOrder, isActive };
}

function isValidImageRef(value: string) {
  return !value || value.startsWith("/") || /^https?:\/\//i.test(value);
}

function isValidLink(value: string) {
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

function validate(data: ReturnType<typeof clean>) {
  if (!data.title) return "Banner title is required.";
  if (!data.desktopImage) return "Desktop banner image is required.";
  if (!isValidImageRef(data.desktopImage)) return "Desktop image must be an upload path or a valid URL.";
  if (!isValidImageRef(data.mobileImage)) return "Mobile image must be an upload path or a valid URL.";
  if (!data.buttonText) return "Button text is required.";
  if (!data.buttonLink || !isValidLink(data.buttonLink)) return "Button link must be a valid path (e.g. /booking) or URL.";
  if (!Number.isFinite(data.displayOrder) || data.displayOrder < 0) return "Display order must be 0 or more.";
  return null;
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  await connectSequelize();
  const banners = await HeroBanner.findAll({
    order: [["displayOrder", "ASC"], ["createdAt", "DESC"]],
    raw: true,
  });
  return NextResponse.json({ banners });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const banner = await HeroBanner.create(data);
  return NextResponse.json({ banner: banner.toJSON() });
}

export async function PUT(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);

  // Bulk reorder: { action: "reorder", items: [{ id, displayOrder }] }
  if (body?.action === "reorder") {
    const items = Array.isArray(body?.items) ? body.items : [];
    if (items.length === 0) return badRequest("No banner order items provided.");
    await connectSequelize();
    for (const item of items) {
      const id = String(item?.id ?? "").trim();
      const displayOrder = Number(item?.displayOrder ?? 0);
      if (!id || !Number.isFinite(displayOrder) || displayOrder < 0) continue;
      await HeroBanner.update({ displayOrder }, { where: { id } });
    }
    return NextResponse.json({ ok: true });
  }

  const id = String(body?.id ?? "").trim();
  if (!id) return badRequest("Banner id is required.");
  const data = clean(body);
  const error = validate(data);
  if (error) return badRequest(error);
  await connectSequelize();
  const banner = await HeroBanner.findByPk(id);
  if (!banner) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const prevDesktop = String((banner as any).desktopImage || "").trim();
  const prevMobile = String((banner as any).mobileImage || "").trim();
  await banner.update(data);
  if (prevDesktop && prevDesktop !== data.desktopImage && isManagedUploadUrl(prevDesktop)) await deleteAdminImage(prevDesktop);
  if (prevMobile && prevMobile !== data.mobileImage && isManagedUploadUrl(prevMobile)) await deleteAdminImage(prevMobile);
  return NextResponse.json({ banner: banner.toJSON() });
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("Banner id is required.");
  await connectSequelize();
  const banner = await HeroBanner.findByPk(id);
  const prevDesktop = String((banner as any)?.desktopImage || "").trim();
  const prevMobile = String((banner as any)?.mobileImage || "").trim();
  await HeroBanner.destroy({ where: { id } });
  if (prevDesktop && isManagedUploadUrl(prevDesktop)) await deleteAdminImage(prevDesktop);
  if (prevMobile && isManagedUploadUrl(prevMobile)) await deleteAdminImage(prevMobile);
  return NextResponse.json({ ok: true });
}
