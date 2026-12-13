"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Trip = {
  id: string;
  fromCity: string;
  toCity: string;
  price: number;
  vehicleImage?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

const imageOptions = [
  { label: "Swift Dzire (Sedan)", value: "/images/fleet/swift-dzire.png" },
  { label: "Toyota Etios", value: "/images/fleet/toyota-etios.png" },
  { label: "Innova Crysta", value: "/images/fleet/innova-crysta.png" },
  { label: "Force Urbania", value: "/images/fleet/force-urbania.png" },
];

const empty = {
  fromCity: "",
  toCity: "",
  price: "",
  vehicleImage: imageOptions[0].value,
  isActive: true,
  displayOrder: "0",
};

const PAGE_SIZE = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

async function deleteManagedUpload(url: string) {
  if (!url) return;
  await fetch("/api/admin/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  }).catch(() => undefined);
}

export default function AdminPopularTrips() {
  const [items, setItems] = useState<Trip[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingUploadUrl, setPendingUploadUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const isPresetImage = imageOptions.some((o) => o.value === form.vehicleImage);
  const selectValue = isPresetImage ? form.vehicleImage : "__custom__";

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/popular-trips", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load popular trips.");
      setItems(data.trips || []);
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Failed to load popular trips." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((t) => [t.fromCity, t.toCity, String(t.price)].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [items, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  function startEdit(trip: Trip) {
    setEditingId(trip.id);
    setForm({
      fromCity: trip.fromCity,
      toCity: trip.toCity,
      price: String(trip.price ?? ""),
      vehicleImage: trip.vehicleImage || imageOptions[0].value,
      isActive: trip.isActive !== false,
      displayOrder: String(trip.displayOrder ?? 0),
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
      setForm((f) => ({ ...f, vehicleImage: data.url }));
      setNotice({ type: "success", text: "Image uploaded. Save the trip to apply it." });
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
    setForm((f) => ({ ...f, vehicleImage: "" }));
    if (fileRef.current) fileRef.current.value = "";
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const fromCity = form.fromCity.trim();
    const toCity = form.toCity.trim();
    const price = Number(form.price);
    const displayOrder = Number(form.displayOrder || 0);
    if (!fromCity) return setNotice({ type: "error", text: "Source city is required." });
    if (!toCity) return setNotice({ type: "error", text: "Destination city is required." });
    if (fromCity.toLowerCase() === toCity.toLowerCase()) return setNotice({ type: "error", text: "Source and destination cannot be the same." });
    if (!Number.isFinite(price) || price <= 0) return setNotice({ type: "error", text: "Price must be greater than 0." });
    setSaving(true);
    try {
      const payload = { ...(editingId ? { id: editingId } : {}), fromCity, toCity, price, vehicleImage: form.vehicleImage.trim(), isActive: form.isActive, displayOrder };
      const res = await fetch("/api/admin/popular-trips", { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save trip.");
      setNotice({ type: "success", text: editingId ? "Popular trip updated." : "Popular trip added." });
      setPendingUploadUrl(null);
      setEditingId(null);
      setForm(empty);
      if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save trip." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(trip: Trip) {
    const res = await fetch("/api/admin/popular-trips", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...trip, id: trip.id, isActive: !trip.isActive }) });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not update status." }); return; }
    setNotice({ type: "success", text: "Trip status updated." });
    await load();
  }

  async function remove(trip: Trip) {
    if (!confirm(`Delete ${trip.fromCity} → ${trip.toCity}?`)) return;
    const res = await fetch(`/api/admin/popular-trips?id=${trip.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not delete trip." }); return; }
    setNotice({ type: "success", text: "Trip deleted." });
    if (editingId === trip.id) reset();
    await load();
  }

  return (
    <AdminShell title="Popular Trips" description="Manage homepage popular trip cards and WhatsApp booking offers.">
      {notice && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">{editingId ? "Edit popular trip" : "Add popular trip"}</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Source city</label>
              <Input value={form.fromCity} onChange={(e) => setForm({ ...form, fromCity: e.target.value })} className="rounded-xl" placeholder="Chennai" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Destination city</label>
              <Input value={form.toCity} onChange={(e) => setForm({ ...form, toCity: e.target.value })} className="rounded-xl" placeholder="Pondicherry" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Price (₹)</label>
                <Input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-xl" placeholder="2710" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Display order</label>
                <Input type="number" min="0" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} className="rounded-xl" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Vehicle image</label>
              <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                {form.vehicleImage ? (
                  <div className="flex items-center gap-3">
                    <img src={form.vehicleImage} alt="Trip vehicle preview" className="h-16 w-24 rounded-lg border border-border bg-white object-contain" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-muted-foreground">{form.vehicleImage}</p>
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
                <input ref={fileRef} type="file" accept={ACCEPTED_IMAGES} className="hidden" onChange={(e) => handleImageFile(e.target.files?.[0] || null)} />
                <select
                  value={selectValue}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v !== "__custom__") {
                      if (pendingUploadUrl && v !== pendingUploadUrl) { void deleteManagedUpload(pendingUploadUrl); setPendingUploadUrl(null); }
                      setForm((f) => ({ ...f, vehicleImage: v }));
                    }
                  }}
                  className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
                >
                  {imageOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  {!isPresetImage && <option value="__custom__">Custom / uploaded image</option>}
                </select>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Image path / URL</label>
                  <Input value={form.vehicleImage} onChange={(e) => { const v = e.target.value; if (pendingUploadUrl && v !== pendingUploadUrl) { void deleteManagedUpload(pendingUploadUrl); setPendingUploadUrl(null); } setForm({ ...form, vehicleImage: v }); }} className="rounded-xl bg-white" placeholder="/images/fleet/swift-dzire.png" />
                </div>
                <p className="text-xs text-muted-foreground">Pick a fleet image, upload from your computer, or enter a valid image path/URL.</p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (show on homepage)
            </label>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving || uploading} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : editingId ? "Update trip" : "Add trip"}</Button>
              {editingId && <Button type="button" variant="outline" className="rounded-xl" onClick={reset}>Cancel</Button>}
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold">All popular trips</h2>
              <p className="text-sm text-muted-foreground">{filtered.length} trips</p>
            </div>
            <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search trips..." className="max-w-xs rounded-xl" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Route</th>
                  <th className="p-3 font-medium">Price</th>
                  <th className="p-3 font-medium">Order</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading trips...</td></tr>}
                {!loading && paged.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No popular trips found.</td></tr>}
                {!loading && paged.map((trip) => (
                  <tr key={trip.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <div className="font-medium">{trip.fromCity} → {trip.toCity}</div>
                      <div className="max-w-[260px] truncate text-xs text-muted-foreground">{trip.vehicleImage || "No image"}</div>
                    </td>
                    <td className="p-3 font-semibold">₹{Number(trip.price).toLocaleString("en-IN")}</td>
                    <td className="p-3">{trip.displayOrder}</td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(trip)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${trip.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {trip.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <button onClick={() => startEdit(trip)} className="text-xs font-medium text-primary hover:underline">Edit</button>
                        <button onClick={() => remove(trip)} className="text-xs font-medium text-red-600 hover:underline">Delete</button>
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
