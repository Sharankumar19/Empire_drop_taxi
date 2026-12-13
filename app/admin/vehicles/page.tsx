"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fleetVehicles } from "@/lib/fleet";
import { AdminShell } from "@/components/admin/admin-shell";

// Defaults follow the central fleet config so a newly added vehicle starts
// from the current sedan rate instead of a stale hard-coded value.
const base = fleetVehicles[0];

const empty = {
  name: "",
  slug: "",
  seats: 4,
  bags: 3,
  ac: true,
  ratePerKm: base?.ratePerKm ?? 15,
  minKmPerDay: base?.minKmPerDay ?? 250,
  driverBata: base?.driverBata ?? 300,
  nightChargePercent: base?.nightChargePercent ?? 25,
  isActive: true,
};

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState<Record<string, unknown>>(empty);
  const [editing, setEditing] = useState<string | null>(null);

  async function load() { const r = await fetch("/api/admin/vehicles"); const j = await r.json(); setVehicles(j.vehicles || []); }
  useEffect(() => { load(); }, []);

  async function save() {
    const method = editing ? "PUT" : "POST";
    const body = editing ? { _id: editing, ...form } : form;
    await fetch("/api/admin/vehicles", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setForm(empty); setEditing(null); load();
  }

  async function remove(id: string) {
    if (!confirm("Deactivate this vehicle?")) return;
    const res = await fetch(`/api/admin/vehicles?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Could not deactivate vehicle."); return; }
    load();
  }

  return (
    <AdminShell title="Vehicles" description="Manage vehicle records. For pricing, use the Tariffs page.">
      <div>
      <div className="grid gap-2 sm:grid-cols-4 mb-4">
        <Input placeholder="Name" value={String(form.name)} onChange={(e)=>setForm({...form,name:e.target.value})} className="rounded-xl" />
        <Input placeholder="Slug" value={String(form.slug)} onChange={(e)=>setForm({...form,slug:e.target.value})} className="rounded-xl" />
        <Input placeholder="Seats" type="number" value={String(form.seats)} onChange={(e)=>setForm({...form,seats:Number(e.target.value)})} className="rounded-xl" />
        <Input placeholder="Rate/km" type="number" value={String(form.ratePerKm)} onChange={(e)=>setForm({...form,ratePerKm:Number(e.target.value)})} className="rounded-xl" />
        <Input placeholder="Min km/day" type="number" value={String(form.minKmPerDay)} onChange={(e)=>setForm({...form,minKmPerDay:Number(e.target.value)})} className="rounded-xl" />
        <Input placeholder="Bata" type="number" value={String(form.driverBata)} onChange={(e)=>setForm({...form,driverBata:Number(e.target.value)})} className="rounded-xl" />
        <Input placeholder="Night %" type="number" value={String(form.nightChargePercent)} onChange={(e)=>setForm({...form,nightChargePercent:Number(e.target.value)})} className="rounded-xl" />
        <Button onClick={save} className="rounded-xl bg-primary text-primary-foreground">{editing?"Update":"Add"}</Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Seats</th><th className="p-3 text-left">Rate</th><th className="p-3 text-left">Actions</th></tr></thead>
          <tbody>
            {vehicles.map((v)=>(
              <tr key={String(v._id)} className="border-t border-border">
                <td className="p-3">{String(v.name)}</td>
                <td className="p-3">{Number(v.seats)}</td>
                <td className="p-3">₹{Number(v.ratePerKm)}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={()=>{setForm(v);setEditing(String(v._id));}} className="text-primary text-xs">Edit</button>
                  <button onClick={()=>remove(String(v._id))} className="text-destructive text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </AdminShell>
  );
}
