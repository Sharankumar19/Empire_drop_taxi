"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type City = {
  id: string;
  name: string;
  slug: string;
  state: string;
  isActive: boolean;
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

const empty = { name: "", slug: "", state: "Tamil Nadu", isActive: true, metaTitle: "", metaDescription: "", canonicalUrl: "", focusKeyword: "", seoContent: "", ogImage: "", isIndexable: true, seoSchemaEnabled: true };
const PAGE_SIZE = 10;

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

export default function AdminCities() {
  const [items, setItems] = useState<City[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cities", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load cities.");
      setItems(data.cities || []);
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Failed to load cities." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => [c.name, c.slug, c.state].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [items, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  function startEdit(city: City) {
    setEditingId(city.id);
    setForm({ name: city.name, slug: city.slug, state: city.state, isActive: city.isActive, metaTitle: city.metaTitle ?? "", metaDescription: city.metaDescription ?? "", canonicalUrl: city.canonicalUrl ?? "", focusKeyword: city.focusKeyword ?? "", seoContent: city.seoContent ?? "", ogImage: city.ogImage ?? "", isIndexable: city.isIndexable !== false, seoSchemaEnabled: city.seoSchemaEnabled !== false });
    setNotice(null);
  }

  function reset() {
    setEditingId(null);
    setForm(empty);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const name = form.name.trim();
    const slug = slugify(form.slug || form.name);
    const state = form.state.trim();
    if (!name) return setNotice({ type: "error", text: "City name is required." });
    if (!state) return setNotice({ type: "error", text: "State is required." });
    setSaving(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const body = { ...(editingId ? { id: editingId } : {}), name, slug, state, isActive: form.isActive, metaTitle: form.metaTitle, metaDescription: form.metaDescription, canonicalUrl: form.canonicalUrl, focusKeyword: form.focusKeyword, seoContent: form.seoContent, ogImage: form.ogImage, isIndexable: form.isIndexable, seoSchemaEnabled: form.seoSchemaEnabled };
      const res = await fetch("/api/admin/cities", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save city.");
      setNotice({ type: "success", text: editingId ? "City updated." : "City added." });
      reset();
      await load();
    } catch (e: any) {
      setNotice({ type: "error", text: e.message || "Could not save city." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(city: City) {
    setNotice(null);
    const res = await fetch("/api/admin/cities", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...city, id: city.id, isActive: !city.isActive }),
    });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not update status." }); return; }
    setNotice({ type: "success", text: `${city.name} ${city.isActive ? "deactivated" : "activated"}.` });
    await load();
  }

  async function remove(city: City) {
    if (!confirm(`Delete ${city.name}? This cannot be undone.`)) return;
    setNotice(null);
    const res = await fetch(`/api/admin/cities?id=${city.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setNotice({ type: "error", text: data.error || "Could not delete city." }); return; }
    setNotice({ type: "success", text: "City deleted." });
    if (editingId === city.id) reset();
    await load();
  }

  return (
    <AdminShell title="Cities" description="Manage service cities used by routes and the public site.">
      {notice && (
        <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${notice.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
          {notice.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <form onSubmit={save} className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">{editingId ? "Edit city" : "Add city"}</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">City name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editingId ? form.slug : slugify(e.target.value) })} className="rounded-xl" placeholder="Chennai" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Slug</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className="rounded-xl" placeholder="chennai" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">State</label>
              <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-xl" placeholder="Tamil Nadu" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>
            <details className="rounded-xl border border-border p-3">
              <summary className="cursor-pointer text-sm font-medium">SEO settings (optional)</summary>
              <div className="mt-3 space-y-3">
                <div><label className="mb-1 block text-xs font-medium">Meta title</label><Input value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} className="rounded-xl" /></div>
                <div><label className="mb-1 block text-xs font-medium">Meta description</label><textarea value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} className="min-h-20 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm" /></div>
                <div><label className="mb-1 block text-xs font-medium">Focus keyword</label><Input value={form.focusKeyword} onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })} className="rounded-xl" /></div>
                <div><label className="mb-1 block text-xs font-medium">Canonical URL</label><Input value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} className="rounded-xl" placeholder="/city/cuddalore" /></div>
                <div><label className="mb-1 block text-xs font-medium">OG image URL</label><Input value={form.ogImage} onChange={(e) => setForm({ ...form, ogImage: e.target.value })} className="rounded-xl" /></div>
                <div><label className="mb-1 block text-xs font-medium">SEO content</label><textarea value={form.seoContent} onChange={(e) => setForm({ ...form, seoContent: e.target.value })} className="min-h-24 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm" /></div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isIndexable} onChange={(e) => setForm({ ...form, isIndexable: e.target.checked })} /> Indexable</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.seoSchemaEnabled} onChange={(e) => setForm({ ...form, seoSchemaEnabled: e.target.checked })} /> Enable schema markup</label>
              </div>
            </details>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={saving} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : editingId ? "Update city" : "Add city"}</Button>
              {editingId && <Button type="button" variant="outline" className="rounded-xl" onClick={reset}>Cancel</Button>}
            </div>
          </div>
        </form>

        <div className="rounded-2xl border border-border bg-white">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold">All cities</h2>
              <p className="text-sm text-muted-foreground">{filtered.length} cities</p>
            </div>
            <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Search cities..." className="max-w-xs rounded-xl" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3 font-medium">Name</th>
                  <th className="p-3 font-medium">State</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Updated</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading cities...</td></tr>}
                {!loading && paged.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No cities found.</td></tr>}
                {!loading && paged.map((city) => (
                  <tr key={city.id} className="border-t border-border align-top">
                    <td className="p-3">
                      <div className="font-medium">{city.name}</div>
                      <div className="text-xs text-muted-foreground">{city.slug}</div>
                    </td>
                    <td className="p-3">{city.state}</td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(city)} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${city.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {city.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{city.updatedAt ? new Date(city.updatedAt).toLocaleDateString("en-IN") : "-"}</td>
                    <td className="p-3">
                      <div className="flex gap-3">
                        <button onClick={() => startEdit(city)} className="text-xs font-medium text-primary hover:underline">Edit</button>
                        <button onClick={() => remove(city)} className="text-xs font-medium text-red-600 hover:underline">Delete</button>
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
