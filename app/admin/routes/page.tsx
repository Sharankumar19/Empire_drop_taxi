"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type City = { id: string; name: string; slug: string; isActive: boolean };
type RouteRow = {
  id: string;
  from: string;
  to: string;
  slug: string;
  distanceKm: number;
  durationMin?: number;
  fixedFare?: number;
  isActive?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  focusKeyword?: string;
  seoContent?: string;
  ogImage?: string;
  isIndexable?: boolean;
  seoSchemaEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const empty = { from: "", to: "", distanceKm: "", durationMin: "", fixedFare: "", isActive: true, metaTitle: "", metaDescription: "", canonicalUrl: "", focusKeyword: "", seoContent: "", ogImage: "", isIndexable: true, seoSchemaEnabled: true };
const PAGE_SIZE = 10;

function title(slug: string) {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminRoutes() {
  const [items, setItems] = useState<RouteRow[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [rRes, cRes] = await Promise.all([
        fetch("/api/admin/routes", { cache: "no-store" }),
        fetch("/api/admin/cities", { cache: "no-store" }),
      ]);
      const rData = await rRes.json();
      const cData = await cRes.json();
      if (!rRes.ok) throw new Error(rData.error || "Failed to load routes.");
      if (!cRes.ok) throw new Error(cData.error || "Failed to load cities.");
      setItems(rData.routes || []);
      setCities(cData.cities || []);
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Failed to load data." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name || title(slug);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((r) => {
      const hay = `${r.from} ${r.to} ${cityName(r.from)} ${cityName(r.to)} ${r.slug}`.toLowerCase();
      const matchesQuery = !q || hay.includes(q);
      const active = r.isActive !== false;
      const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? active : !active);
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter, cities]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  function startEdit(route: RouteRow) {
    setEditingId(route.id);
    setForm({
      from: route.from,
      to: route.to,
      distanceKm: String(route.distanceKm ?? ""),
      durationMin: route.durationMin == null ? "" : String(route.durationMin),
      fixedFare: route.fixedFare == null ? "" : String(route.fixedFare),
      isActive: route.isActive !== false,
      metaTitle: route.metaTitle ?? "",
      metaDescription: route.metaDescription ?? "",
      canonicalUrl: route.canonicalUrl ?? "",
      focusKeyword: route.focusKeyword ?? "",
      seoContent: route.seoContent ?? "",
      ogImage: route.ogImage ?? "",
      isIndexable: route.isIndexable !== false,
      seoSchemaEnabled: route.seoSchemaEnabled !== false,
    });
    setNotice(null);
  }

  function reset() { setEditingId(null); setForm(empty); }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!form.from || !form.to) return setNotice({ type: "error", text: "Select both source and destination cities." });
    if (form.from === form.to) return setNotice({ type: "error", text: "Source and destination cannot be the same." });
    const distanceKm = Number(form.distanceKm);
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) return setNotice({ type: "error", text: "Distance must be greater than 0." });
    setSaving(true);
    try {
      const payload = {
        ...(editingId ? { id: editingId } : {}),
        from: form.from,
        to: form.to,
        slug: `${form.from}-to-${form.to}`,
        distanceKm,
        durationMin: form.durationMin === "" ? undefined : Number(form.durationMin),
        fixedFare: form.fixedFare === "" ? undefined : Number(form.fixedFare),
        isActive: form.isActive,
        metaTitle: form.metaTitle,
        metaDescription: form.metaDescription,
        canonicalUrl: form.canonicalUrl,
        focusKeyword: form.focusKeyword,
        seoContent: form.seoContent,
        ogImage: form.ogImage,
        isIndexable: form.isIndexable,
        seoSchemaEnabled: form.seoSchemaEnabled,
      };
      const res = await fetch("/api/admin/routes", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save route.");
      setNotice({ type: "success", text: editingId ? "Route updated." : "Route added." });
      reset();
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save route." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(route: RouteRow) {
    const res = await fetch("/api/admin/routes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...route, id: route.id, isActive: !(route.isActive !== false) }),
    });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not update route." }); return; }
    setNotice({ type: "success", text: "Route status updated." });
    await load();
  }

  async function remove(route: RouteRow) {
    if (!confirm(`Delete route ${cityName(route.from)} → ${cityName(route.to)}?`)) return;
    const res = await fetch(`/api/admin/routes?id=${route.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not delete route." }); return; }
    setNotice({ type: "success", text: "Route deleted." });
    if (editingId === route.id) reset();
    await load();
  }

  async function createReverse(route: RouteRow) {
    const res = await fetch("/api/admin/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        from: route.to,
        to: route.from,
        slug: `${route.to}-to-${route.from}`,
        distanceKm: route.distanceKm,
        durationMin: route.durationMin,
        fixedFare: route.fixedFare,
        isActive: route.isActive !== false,
      }),
    });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not create reverse route." }); return; }
    setNotice({ type: "success", text: "Reverse route created." });
    await load();
  }

  return (
    <AdminShell title="Routes" description="Manage source/destination routes, distance, and status.">
      {notice && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">{editingId ? "Edit route" : "Add route"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cities come from the Cities module.</p>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Source city</label>
              <select value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
                <option value="">Select source city</option>
                {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Destination city</label>
              <select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} className="h-10 w-full rounded-xl border border-input bg-white px-3 text-sm">
                <option value="">Select destination city</option>
                {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Distance (km)</label>
              <Input type="number" min="1" value={form.distanceKm} onChange={(e) => setForm({ ...form, distanceKm: e.target.value })} className="rounded-xl" placeholder="350" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Duration (min)</label>
                <Input type="number" min="0" value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} className="rounded-xl" placeholder="360" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Fixed fare (optional)</label>
                <Input type="number" min="0" value={form.fixedFare} onChange={(e) => setForm({ ...form, fixedFare: e.target.value })} className="rounded-xl" placeholder="0" />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>

            <details className="rounded-xl border border-border p-3">
              <summary className="cursor-pointer text-sm font-medium">SEO settings (optional)</summary>
              <div className="mt-3 space-y-3">
                <div><label className="mb-1 block text-xs font-medium">Meta title</label><Input value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} className="rounded-xl" placeholder="Custom SEO title" /></div>
                <div><label className="mb-1 block text-xs font-medium">Meta description</label><textarea value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} className="min-h-20 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm" placeholder="Unique meta description" /></div>
                <div><label className="mb-1 block text-xs font-medium">Focus keyword</label><Input value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} className="rounded-xl" placeholder="e.g. Trichy to Madurai taxi" /></div>
                <div><label className="mb-1 block text-xs font-medium">Canonical URL (optional)</label><Input value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} className="rounded-xl" placeholder="/routes/chennai-to-pondicherry" /></div>
                <div><label className="mb-1 block text-xs font-medium">OG image URL (optional)</label><Input value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} className="rounded-xl" placeholder="/images/editorial/road.jpg" /></div>
                <div><label className="mb-1 block text-xs font-medium">SEO content (optional)</label><textarea value={form.seoContent} onChange={(e) => setForm({ ...form, seoContent: e.target.value })} className="min-h-28 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm" placeholder="Route-specific helpful content" /></div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isIndexable} onChange={(e) => setForm({ ...form, isIndexable: e.target.checked })} /> Indexable (allow search engines)</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.seoSchemaEnabled} onChange={(e) => setForm({ ...form, seoSchemaEnabled: e.target.checked })} /> Enable schema markup</label>
                <p className="text-xs text-muted-foreground">Tip: keep titles/descriptions unique and descriptive. No fake prices or reviews.</p>
              </div>
            </details>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : editingId ? "Update route" : "Add route"}</Button>
              {editingId && <Button type="button" variant="outline" className="rounded-xl" onClick={reset}>Cancel</Button>}
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold">All routes</h2>
              <p className="text-sm text-muted-foreground">{filtered.length} routes</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search routes..." className="rounded-xl sm:w-56" />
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
                  <th className="p-3 font-medium">Route</th>
                  <th className="p-3 font-medium">Distance</th>
                  <th className="p-3 font-medium">Duration</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading routes...</td></tr>}
                {!loading && paged.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No routes found.</td></tr>}
                {!loading && paged.map((route) => (
                  <tr key={route.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <div className="font-medium">{cityName(route.from)} → {cityName(route.to)}</div>
                      <div className="text-xs text-muted-foreground">{route.slug}</div>
                    </td>
                    <td className="p-3">{Number(route.distanceKm)} km</td>
                    <td className="p-3">{route.durationMin ? `${route.durationMin} min` : "-"}</td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(route)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${(route.isActive !== false) ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {(route.isActive !== false) ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-3">
                        <button onClick={() => startEdit(route)} className="text-xs font-medium text-primary hover:underline">Edit</button>
                        <button onClick={() => createReverse(route)} className="text-xs font-medium text-muted-foreground hover:underline">Reverse</button>
                        <button onClick={() => remove(route)} className="text-xs font-medium text-red-600 hover:underline">Delete</button>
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
