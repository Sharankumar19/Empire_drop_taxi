"use client";
import { useEffect, useState } from "react";

export default function AdminEnquiries() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  useEffect(() => { fetch("/api/admin/enquiries").then(r=>r.json()).then(j=>setItems(j.enquiries||[])); }, []);
  return (
    <div className="p-6">
      <h1 className="text-2xl font-heading font-bold mb-4">Enquiries</h1>
      <div className="space-y-3">
        {items.map((e)=>(
          <div key={String(e._id)} className="rounded-2xl border border-border p-4">
            <div className="font-semibold">{String(e.name)} <span className="text-xs text-muted-foreground">{String(e.phone)}</span></div>
            <div className="text-sm text-muted-foreground mt-1">{String(e.message)}</div>
          </div>
        ))}
        {items.length===0 && <p className="text-muted-foreground">No enquiries</p>}
      </div>
    </div>
  );
}
