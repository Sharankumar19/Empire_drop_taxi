"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Vehicle = {
  id: string;
  name: string;
  slug: string;
  seats: number;
  bags: number;
  ac: boolean;
  ratePerKm: number;
  minKmPerDay: number;
  driverBata: number;
  nightChargePercent: number;
  image?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const empty = {
  name: "",
  slug: "",
  seats: "4",
  bags: "3",
  ac: true,
  ratePerKm: "",
  minKmPerDay: "250",
  driverBata: "300",
  nightChargePercent: "25",
  image: "",
  isActive: true,
};

const PAGE_SIZE = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

async function deleteManagedUpload(url: string) {
  if (!url) return;
  await fetch("/api/admin/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => undefined);
}

export default function AdminRates() {
  const [items, setItems] = useState<Vehicle[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingUploadUrl, setPendingUploadUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vehicles", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load tariffs.");
      setItems(data.vehicles || []);
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Failed to load tariffs." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((v) => {
      const hay = `${v.name} ${v.slug} ${v.ratePerKm}`.toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? v.isActive : !v.isActive);
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  function startEdit(v: Vehicle) {
    setEditingId(v.id);
    setForm({
      name: v.name,
      slug: v.slug,
      seats: String(v.seats ?? ""),
      bags: String(v.bags ?? ""),
      ac: v.ac !== false,
      ratePerKm: String(v.ratePerKm ?? ""),
      minKmPerDay: String(v.minKmPerDay ?? ""),
      driverBata: String(v.driverBata ?? ""),
      nightChargePercent: String(v.nightChargePercent ?? ""),
      image: v.image || "",
      isActive: v.isActive !== false,
    });
    setPendingUploadUrl(null);
    setNotice(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function reset() {
    if (pendingUploadUrl) void deleteManagedUpload(pendingUploadUrl);
    setPendingUploadUrl(null);
    setEditingId(null);
    setForm(empty);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleImageFile(file: File | null) {
    if (!file) return;
    setNotice(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setNotice({ type: "error", text: "Only JPG, JPEG, PNG, and WebP images are allowed." });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice({ type: "error", text: "Image must be 5 MB or smaller." });
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "Image upload failed.");
      if (pendingUploadUrl && pendingUploadUrl !== data.url) void deleteManagedUpload(pendingUploadUrl);
      setPendingUploadUrl(data.url);
      setForm((f) => ({ ...f, image: data.url }));
      setNotice({ type: "success", text: "Image uploaded. Save the vehicle to apply it." });
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Image upload failed." });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function clearImage() {
    if (pendingUploadUrl) void deleteManagedUpload(pendingUploadUrl);
    setPendingUploadUrl(null);
    setForm((f) => ({ ...f, image: "" }));
    if (fileRef.current) fileRef.current.value = "";
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!form.name.trim()) return setNotice({ type: "error", text: "Vehicle name is required." });
    const ratePerKm = Number(form.ratePerKm);
    if (!Number.isFinite(ratePerKm) || ratePerKm <= 0) return setNotice({ type: "error", text: "Rate per km must be greater than 0." });
    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        name: form.name.trim(),
        slug: slugify(form.slug || form.name),
        seats: Number(form.seats),
        bags: Number(form.bags),
        ac: form.ac,
        ratePerKm,
        minKmPerDay: Number(form.minKmPerDay),
        driverBata: Number(form.driverBata),
        nightChargePercent: Number(form.nightChargePercent),
        image: form.image.trim(),
        isActive: form.isActive,
      };
      const res = await fetch("/api/admin/vehicles", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save tariff.");
      setNotice({ type: "success", text: editingId ? "Tariff updated." : "Vehicle/tariff added." });
      setPendingUploadUrl(null);
      setEditingId(null);
      setForm(empty);
      if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save tariff." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(v: Vehicle) {
    const res = await fetch("/api/admin/vehicles", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...v, id: v.id, isActive: !v.isActive }),
    });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not update status." }); return; }
    setNotice({ type: "success", text: `${v.name} ${v.isActive ? "deactivated" : "activated"}.` });
    await load();
  }

  async function remove(v: Vehicle) {
    if (!confirm(`Deactivate ${v.name}? It will be hidden from booking but kept for existing records.`)) return;
    const res = await fetch(`/api/admin/vehicles?id=${v.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not deactivate vehicle." }); return; }
    setNotice({ type: "success", text: "Vehicle deactivated." });
    if (editingId === v.id) reset();
    await load();
  }

  return (
    <AdminShell title="Tariffs" description="Manage vehicle categories and per-kilometre pricing. Changes are stored in the database and used by booking/fare calculation.">
      {notice && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">{editingId ? "Edit tariff" : "Add vehicle / tariff"}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <label className="mb-1 block text-sm font-medium">Vehicle name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editingId ? form.slug : slugify(e.target.value) })} className="rounded-xl" placeholder="Sedan (Swift Dzire)" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Slug</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="rounded-xl" placeholder="sedan" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Rate / km (₹)</label>
                <Input type="number" min="1" value={form.ratePerKm} onChange={(e) => setForm({ ...form, ratePerKm: e.target.value })} className="rounded-xl" placeholder="15" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Seats</label>
                <Input type="number" min="1" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} className="rounded-xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Min km / day</label>
                <Input type="number" min="0" value={form.minKmPerDay} onChange={(e) => setForm({ ...form, minKmPerDay: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Driver bata (₹)</label>
                <Input type="number" min="0" value={form.driverBata} onChange={(e) => setForm({ ...form, driverBata: e.target.value })} className="rounded-xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Night charge (%)</label>
                <Input type="number" min="0" value={form.nightChargePercent} onChange={(e) => setForm({ ...form, nightChargePercent: e.target.value })} className="rounded-xl" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Bags</label>
                <Input type="number" min="0" value={form.bags} onChange={(e) => setForm({ ...form, bags: e.target.value })} className="rounded-xl" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Vehicle image</label>
              <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                {form.image ? (
                  <div className="flex items-center gap-3">
                    <img src={form.image} alt="Vehicle preview" className="h-16 w-24 rounded-lg border border-border bg-white object-contain" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-muted-foreground">{form.image}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button type="button" variant="outline" className="h-8 rounded-lg px-3 text-xs" onClick={() => fileRef.current?.click()} disabled={uploading}>
                          {uploading ? "Uploading..." : "Replace image"}
                        </Button>
                        <Button type="button" variant="outline" className="h-8 rounded-lg px-3 text-xs" onClick={clearImage} disabled={uploading}>
                          Remove image
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="outline" className="rounded-lg" onClick={() => fileRef.current?.click()} disabled={uploading}>
                      {uploading ? "Uploading..." : "Upload image"}
                    </Button>
                    <span className="text-xs text-muted-foreground">JPG, PNG or WebP. Max 5 MB.</span>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  className="hidden"
                  onChange={(e) => handleImageFile(e.target.files?.[0] || null)}
                />
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Image path / URL (optional)</label>
                  <Input value={form.image} onChange={(e) => { const v = e.target.value; if (pendingUploadUrl && v !== pendingUploadUrl) { void deleteManagedUpload(pendingUploadUrl); setPendingUploadUrl(null); } setForm({ ...form, image: v }); }} className="rounded-xl bg-white" placeholder="/images/fleet/swift-dzire.png" />
                </div>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active tariff
            </label>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving || uploading} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : editingId ? "Update tariff" : "Add tariff"}</Button>
              {editingId && <Button type="button" variant="outline" className="rounded-xl" onClick={reset}>Cancel</Button>}
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold">Vehicle tariff rates</h2>
              <p className="text-sm text-muted-foreground">{filtered.length} records</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search vehicle/rate..." className="rounded-xl sm:w-56" />
              <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Vehicle</th>
                  <th className="p-3 font-medium">Rate/km</th>
                  <th className="p-3 font-medium">Min km</th>
                  <th className="p-3 font-medium">Bata</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading tariffs...</td></tr>}
                {!loading && paged.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No tariffs found.</td></tr>}
                {!loading && paged.map((v) => (
                  <tr key={v.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <div className="font-medium">{v.name}</div>
                      <div className="text-xs text-muted-foreground">{v.seats} seats · {v.slug}</div>
                    </td>
                    <td className="p-3 font-semibold">₹{Number(v.ratePerKm)}</td>
                    <td className="p-3">{Number(v.minKmPerDay)} km/day</td>
                    <td className="p-3">₹{Number(v.driverBata)}</td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(v)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${v.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {v.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <button onClick={() => startEdit(v)} className="text-xs font-medium text-primary hover:underline">Edit</button>
                        <button onClick={() => remove(v)} className="text-xs font-medium text-red-600 hover:underline">Deactivate</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-sm">
            <span className="text-muted-foreground">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="rounded-lg" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button type="button" variant="outline" className="rounded-lg" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
