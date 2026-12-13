"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminSettings() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  async function load() { const r = await fetch("/api/admin/settings"); const j = await r.json(); setItems(j.settings || []); }
  useEffect(() => { load(); }, []);
  async function save() {
    await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value }) });
    setKey(""); setValue(""); load();
  }
  return (
    <div className="p-6">
      <h1 className="text-2xl font-heading font-bold mb-4">Settings</h1>
      <div className="flex gap-2 mb-4">
        <Input placeholder="Key" value={key} onChange={(e)=>setKey(e.target.value)} className="rounded-xl" />
        <Input placeholder="Value" value={value} onChange={(e)=>setValue(e.target.value)} className="rounded-xl" />
        <Button onClick={save} className="rounded-xl bg-primary text-primary-foreground">Save</Button>
      </div>
      <div className="space-y-2">
        {items.map((s)=>(
          <div key={String(s._id)} className="rounded-xl border border-border p-3 text-sm flex justify-between">
            <span className="font-semibold">{String(s.key)}</span>
            <span className="text-muted-foreground">{String(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
