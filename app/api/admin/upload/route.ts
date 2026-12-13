import { NextResponse } from "next/server";
import { requireAdmin, unauthorized, badRequest } from "@/lib/admin/guard";
import { deleteAdminImage, isManagedUploadUrl, saveAdminImage, validateImageFile } from "@/lib/uploads";

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return badRequest("Image file is required.");

  const validationError = validateImageFile(file);
  if (validationError) return badRequest(validationError);

  try {
    const saved = await saveAdminImage(file);
    return NextResponse.json({ url: saved.url });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => ({}));
  const url = String((body as { url?: string })?.url ?? "").trim();
  if (!url) return badRequest("Image URL is required.");
  if (!isManagedUploadUrl(url)) {
    // Only managed uploads can be deleted through this endpoint.
    return NextResponse.json({ ok: true, skipped: true });
  }
  await deleteAdminImage(url);
  return NextResponse.json({ ok: true });
}
