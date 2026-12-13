"use client";

import { useEffect, useRef, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  desktopImage: string;
  mobileImage?: string;
  buttonText?: string;
  buttonLink?: string;
  displayOrder: number;
  isActive: boolean;
};

const empty = {
  title: "",
  subtitle: "",
  desktopImage: "",
  mobileImage: "",
  buttonText: "Book Now",
  buttonLink: "/booking",
  displayOrder: "0",
  isActive: true,
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

async function deleteManagedUpload(url: string) {
  if (!url) return;
  await fetch("/api/admin/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) }).catch(() => undefined);
}

async function uploadImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Only JPG, JPEG, PNG, and WebP images are allowed.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Image must be 5 MB or smaller.");
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || "Image upload failed.");
  return data.url as string;
}

function ImageField({
  label,
  value,
  onChange,
  required,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
  hint?: string;
}) {
  const ref = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File | null) {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (e: any) {
      setError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}{required ? " *" : " (optional)"}</label>
      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
        {value ? (
          <div className="flex items-center gap-3">
            <img src={value} alt={`${label} preview`} className="h-20 w-36 rounded-lg border border-border bg-white object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-muted-foreground">{value}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="h-8 rounded-lg px-3 text-xs" onClick={() => ref.current?.click()} disabled={uploading}>
                  {uploading ? "Uploading..." : "Replace image"}
                </Button>
                <Button type="button" variant="outline" className="h-8 rounded-lg px-3 text-xs" onClick={() => onChange("")} disabled={uploading}>
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" className="rounded-lg" onClick={() => ref.current?.click()} disabled={uploading}>
              {uploading ? "Uploading..." : "Upload image"}
            </Button>
            <span className="text-xs text-muted-foreground">JPG, PNG or WebP. Max 5 MB.</span>
          </div>
        )}
        <input ref={ref} type="file" accept={ACCEPTED_IMAGES} className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="rounded-xl bg-white" placeholder="/images/destinations/banner.jpg or https://..." />
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    </div>
  );
}

export default function AdminHeroBanners() {
  const [items, setItems] = useState<Banner[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const pendingUploads = useRef<string[]>([]);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/hero-banners", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load banners.");
      setItems((data.banners || []).map((b: any) => ({ ...b, displayOrder: Number(b.displayOrder ?? 0) })));
      setOrderDirty(false);
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Failed to load banners." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function trackUpload(url: string) {
    if (url && (url.startsWith("/uploads/") || url.includes("res.cloudinary.com"))) pendingUploads.current.push(url);
  }
  function untrackUpload(url: string) {
    pendingUploads.current = pendingUploads.current.filter((u) => u !== url);
  }

  function startEdit(b: Banner) {
    setEditingId(b.id);
    setForm({
      title: b.title || "",
      subtitle: b.subtitle || "",
      desktopImage: b.desktopImage || "",
      mobileImage: b.mobileImage || "",
      buttonText: b.buttonText || "Book Now",
      buttonLink: b.buttonLink || "/booking",
      displayOrder: String(b.displayOrder ?? 0),
      isActive: b.isActive !== false,
    });
    setNotice(null);
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!form.title.trim()) return setNotice({ type: "error", text: "Banner title is required." });
    if (!form.desktopImage.trim()) return setNotice({ type: "error", text: "Desktop banner image is required." });
    if (!form.buttonText.trim()) return setNotice({ type: "error", text: "Button text is required." });
    if (!form.buttonLink.trim()) return setNotice({ type: "error", text: "Button link is required." });
    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        desktopImage: form.desktopImage.trim(),
        mobileImage: form.mobileImage.trim(),
        buttonText: form.buttonText.trim(),
        buttonLink: form.buttonLink.trim(),
        displayOrder: Number(form.displayOrder || 0),
        isActive: form.isActive,
      };
      const res = await fetch("/api/admin/hero-banners", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save banner.");
      // uploaded images that were saved are no longer "pending"
      untrackUpload(payload.desktopImage);
      untrackUpload(payload.mobileImage);
      setNotice({ type: "success", text: editingId ? "Banner updated." : "Banner added." });
      reset();
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save banner." });
    } finally {
      setSaving(false);
    }
  }

  async function remove(b: Banner) {
    if (!confirm(`Delete banner "${b.title}"?`)) return;
    const res = await fetch(`/api/admin/hero-banners?id=${b.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not delete banner." }); return; }
    setNotice({ type: "success", text: "Banner deleted." });
    if (editingId === b.id) reset();
    await load();
  }

  async function toggleStatus(b: Banner) {
    const res = await fetch("/api/admin/hero-banners", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...b, isActive: !b.isActive }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not update status." }); return; }
    await load();
  }

  function move(index: number, dir: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next.map((b, i) => ({ ...b, displayOrder: i }));
    });
    setOrderDirty(true);
  }

  async function saveOrder() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/hero-banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reorder", items: items.map((b, i) => ({ id: b.id, displayOrder: i })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save order.");
      setNotice({ type: "success", text: "Banner order saved." });
      setOrderDirty(false);
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save order." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Hero Banners" description="Manage homepage hero carousel banners. Active banners appear on the homepage in display order.">
      {notice && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[440px_minmax(0,1fr)]">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">{editingId ? "Edit banner" : "Add banner"}</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Banner title / heading *</label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl" placeholder="CHENNAI TO ANY DESTINATION" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Subtitle / description</label>
              <textarea value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="min-h-[84px] w-full rounded-xl border border-input bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="Comfortable and reliable taxi services." />
            </div>
            <ImageField
              label="Desktop banner image"
              required
              value={form.desktopImage}
              onChange={(url) => { if (url) trackUpload(url); setForm((f) => ({ ...f, desktopImage: url })); }}
              hint="Used on desktop. Also used on mobile when no mobile image is set."
            />
            <ImageField
              label="Mobile banner image"
              value={form.mobileImage}
              onChange={(url) => { if (url) trackUpload(url); setForm((f) => ({ ...f, mobileImage: url })); }}
              hint="Optional. Shown on mobile devices."
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Button text *</label>
                <Input value={form.buttonText} onChange={(e) => setForm({ ...form, buttonText: e.target.value })} className="rounded-xl" placeholder="Book Now" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Display order</label>
                <Input type="number" min="0" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} className="rounded-xl" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Button link *</label>
              <Input value={form.buttonLink} onChange={(e) => setForm({ ...form, buttonLink: e.target.value })} className="rounded-xl" placeholder="/booking" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (show on homepage)
            </label>

            {form.desktopImage ? (
              <div className="rounded-xl border border-border p-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Banner preview</p>
                <div className="relative overflow-hidden rounded-lg bg-[#3D4348]">
                  <img src={form.desktopImage} alt="Banner preview" className="h-40 w-full object-cover opacity-80" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
                  <div className="absolute inset-0 flex flex-col justify-end p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FEC316]">Empire Drop Taxi</p>
                    <p className="mt-1 text-lg font-extrabold uppercase leading-tight text-white">{form.title || "Banner title"}</p>
                    {form.subtitle ? <p className="mt-1 max-w-[85%] text-xs text-white/80">{form.subtitle}</p> : null}
                    <span className="mt-3 inline-flex h-8 w-fit items-center rounded-lg bg-[#FEC316] px-3 text-xs font-bold text-[#2F3437]">{form.buttonText || "Book Now"}</span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : editingId ? "Update banner" : "Add banner"}</Button>
              {editingId && <Button type="button" variant="outline" className="rounded-xl" onClick={reset}>Cancel</Button>}
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold">Homepage banners</h2>
              <p className="text-sm text-muted-foreground">{items.length} banners · {items.filter((b) => b.isActive).length} active</p>
            </div>
            {orderDirty && (
              <Button type="button" onClick={saveOrder} disabled={saving} className="rounded-xl bg-primary text-primary-foreground">
                {saving ? "Saving..." : "Save order"}
              </Button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Banner</th>
                  <th className="p-3 font-medium">Order</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Loading banners...</td></tr>}
                {!loading && items.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No banners yet. Add your first hero banner.</td></tr>}
                {!loading && items.map((b, idx) => (
                  <tr key={b.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <div className="flex gap-3">
                        {b.desktopImage ? (
                          <img src={b.desktopImage} alt={b.title} className="h-14 w-24 shrink-0 rounded-lg border border-border object-cover bg-muted" />
                        ) : (
                          <div className="h-14 w-24 shrink-0 rounded-lg border border-border bg-muted" />
                        )}
                        <div className="min-w-0">
                          <div className="font-medium">{b.title}</div>
                          <div className="mt-0.5 line-clamp-2 max-w-[320px] text-xs text-muted-foreground">{b.subtitle || "No subtitle"}</div>
                          <div className="mt-1 text-[11px] text-muted-foreground">{b.buttonText || "Book Now"} → {b.buttonLink || "/booking"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 text-sm font-medium">{idx}</span>
                        <div className="flex flex-col gap-1">
                          <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="rounded border border-border px-1.5 py-0.5 text-[10px] disabled:opacity-40">Up</button>
                          <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="rounded border border-border px-1.5 py-0.5 text-[10px] disabled:opacity-40">Down</button>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(b)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${b.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {b.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <button onClick={() => startEdit(b)} className="text-xs font-medium text-primary hover:underline">Edit</button>
                        <button onClick={() => remove(b)} className="text-xs font-medium text-red-600 hover:underline">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
