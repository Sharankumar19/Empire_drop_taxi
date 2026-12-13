import { createHash } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

type SavedImage = { url: string };

function extFromName(name: string) {
  const ext = path.extname(name).toLowerCase().replace(".", "");
  return ext === "jpeg" ? "jpg" : ext;
}

export function validateImageFile(file: File) {
  if (!file || typeof file.size !== "number") return "Image file is required.";
  if (file.size <= 0) return "Image file is empty.";
  if (file.size > MAX_IMAGE_BYTES) return "Image must be 5 MB or smaller.";
  const ext = extFromName(file.name || "");
  const mime = String(file.type || "").toLowerCase();
  const mimeExt = ALLOWED_IMAGE_TYPES.get(mime);
  if (!mimeExt) return "Only JPG, JPEG, PNG, and WebP images are allowed.";
  if (!ext || (ext !== mimeExt && !(mimeExt === "jpg" && ext === "jpg"))) {
    return "Image file extension does not match an allowed image type.";
  }
  return null;
}

function safeBaseName(name: string) {
  const base = path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return (base || "image").slice(0, 40);
}

function uniqueName(file: File) {
  const ext = ALLOWED_IMAGE_TYPES.get(String(file.type).toLowerCase()) || "jpg";
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${Date.now()}-${safeBaseName(file.name || "image")}-${rand}.${ext}`;
}

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function signCloudinary(params: Record<string, string>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

async function saveToCloudinary(file: File): Promise<SavedImage> {
  const cfg = cloudinaryConfig();
  if (!cfg) throw new Error("Cloudinary is not configured.");
  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = process.env.CLOUDINARY_FOLDER || "empire-drop-taxi/admin";
  const signature = signCloudinary({ folder, timestamp }, cfg.apiSecret);

  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", cfg.apiKey);
  fd.append("timestamp", timestamp);
  fd.append("folder", folder);
  fd.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`, {
    method: "POST",
    body: fd,
  });
  const data = (await res.json().catch(() => null)) as { secure_url?: string; error?: { message?: string } } | null;
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }
  return { url: data.secure_url };
}

async function saveToLocal(file: File): Promise<SavedImage> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const name = uniqueName(file);
  const dir = path.join(process.cwd(), "public", "uploads", "admin");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return { url: `/uploads/admin/${name}` };
}

export async function saveAdminImage(file: File): Promise<SavedImage> {
  if (cloudinaryConfig()) return saveToCloudinary(file);
  return saveToLocal(file);
}

function isLocalUploadUrl(url: string) {
  return url.startsWith("/uploads/admin/");
}

function cloudinaryPublicIdFromUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname !== "res.cloudinary.com") return null;
    const marker = "/upload/";
    const idx = u.pathname.indexOf(marker);
    if (idx < 0) return null;
    let rest = u.pathname.slice(idx + marker.length); // v123/folder/name.ext
    rest = rest.replace(/^v\d+\//, "");
    const withoutExt = rest.replace(/\.[a-z0-9]+$/i, "");
    return withoutExt || null;
  } catch {
    return null;
  }
}

export async function deleteAdminImage(url: string | undefined | null) {
  const value = String(url || "").trim();
  if (!value) return;

  if (isLocalUploadUrl(value)) {
    const full = path.join(process.cwd(), "public", value.replace(/^\/+/, ""));
    const uploadsRoot = path.join(process.cwd(), "public", "uploads", "admin") + path.sep;
    if (!full.startsWith(uploadsRoot)) return;
    await unlink(full).catch(() => undefined);
    return;
  }

  const cfg = cloudinaryConfig();
  const publicId = cloudinaryPublicIdFromUrl(value);
  if (!cfg || !publicId) return;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinary({ public_id: publicId, timestamp }, cfg.apiSecret);
  const body = new URLSearchParams({
    public_id: publicId,
    api_key: cfg.apiKey,
    timestamp,
    signature,
  });
  await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/destroy`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  }).catch(() => undefined);
}

export function isManagedUploadUrl(url: string | undefined | null) {
  const value = String(url || "").trim();
  if (!value) return false;
  if (isLocalUploadUrl(value)) return true;
  return cloudinaryPublicIdFromUrl(value) !== null;
}
