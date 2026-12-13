"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const empty = { name: "", phone: "", licenseNo: "", vehicleNo: "", status: "available" };

export default function AdminDrivers() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState<Record<string, unknown>>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  async function load() { const r = await fetch("/api/admin/drivers"); const j = await r.json(); setItems(j.drivers || []); }
  useEffect(() => { load(); }, []);
  async function save() {
    const method = editing ? "PUT" : "POST";
    const body = editing ? { _id: editing, ...form } : form;
    await fetch("/api/admin/drivers", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setForm(empty); setEditing(null); load();
  }
  async function remove(id: string) { await fetch(`/api/admin/drivers?id=${id}`, { method: "DELETE" }); load(); }
  return (
    <div className="p-6">
      <h1 className="text-2xl font-heading font-bold mb-4">Drivers</h1>
      <div className="grid gap-2 sm:grid-cols-4 mb-4">
        <Input placeholder="Name" value={String(form.name)} onChange={(e)=>setForm({...form,name:e.target.value})} className="rounded-xl" />
        <Input placeholder="Phone" value={String(form.phone)} onChange={(e)=>setForm({...form,phone:e.target.value})} className="rounded-xl" />
        <Input placeholder="License No" value={String(form.licenseNo)} onChange={(e)=>setForm({...form,licenseNo:e.target.value})} className="rounded-xl" />
        <Input placeholder="Vehicle No" value={String(form.vehicleNo)} onChange={(e)=>setForm({...form,vehicleNo:e.target.value})} className="rounded-xl" />
        <Button onClick={save} className="rounded-xl bg-primary text-primary-foreground sm:col-span-4">{editing?"Update":"Add"}</Button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted"><tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Phone</th><th className="p-3 text-left">Vehicle</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Actions</th></tr></thead>
          <tbody>
            {items.map((d)=>(
              <tr key={String(d._id)} className="border-t border-border">
                <td className="p-3">{String(d.name)}</td>
                <td className="p-3">{String(d.phone)}</td>
                <td className="p-3">{String(d.vehicleNo)}</td>
                <td className="p-3">{String(d.status)}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={()=>{setForm(d);setEditing(String(d._id));}} className="text-primary text-xs">Edit</button>
                  <button onClick={()=>remove(String(d._id))} className="text-destructive text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
