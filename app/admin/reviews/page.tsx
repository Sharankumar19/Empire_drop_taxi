"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function AdminReviews() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({ name: "", city: "", rating: 5, text: "", isApproved: true });
  async function load() { const r = await fetch("/api/admin/reviews"); const j = await r.json(); setItems(j.reviews || []); }
  useEffect(() => { load(); }, []);
  async function save() {
    await fetch("/api/admin/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setForm({ name: "", city: "", rating: 5, text: "", isApproved: true }); load();
  }
  async function toggle(id: string, val: boolean) {
    await fetch("/api/admin/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ _id: id, isApproved: val }) });
    load();
  }
  async function remove(id: string) { await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" }); load(); }
  return (
    <div className="p-6">
      <h1 className="text-2xl font-heading font-bold mb-4">Reviews</h1>
      <div className="grid gap-2 sm:grid-cols-4 mb-4">
        <input placeholder="Name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="rounded-xl border border-border px-3 py-2 bg-background" />
        <input placeholder="City" value={form.city} onChange={(e)=>setForm({...form,city:e.target.value})} className="rounded-xl border border-border px-3 py-2 bg-background" />
        <input placeholder="Rating" type="number" value={form.rating} onChange={(e)=>setForm({...form,rating:Number(e.target.value)})} className="rounded-xl border border-border px-3 py-2 bg-background" />
        <Button onClick={save} className="rounded-xl bg-primary text-primary-foreground">Add</Button>
        <textarea placeholder="Text" value={form.text} onChange={(e)=>setForm({...form,text:e.target.value})} className="rounded-xl border border-border px-3 py-2 bg-background sm:col-span-4" rows={3} />
      </div>
      <div className="space-y-3">
        {items.map((r)=>(
          <div key={String(r._id)} className="rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{String(r.name)} <span className="text-xs text-muted-foreground">({String(r.city)})</span></div>
              <div className="flex gap-2">
                <button onClick={()=>toggle(String(r._id), !Boolean(r.isApproved))} className="text-xs text-primary">{Boolean(r.isApproved)?"Unapprove":"Approve"}</button>
                <button onClick={()=>remove(String(r._id))} className="text-xs text-destructive">Delete</button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground mt-1">{String(r.text)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
