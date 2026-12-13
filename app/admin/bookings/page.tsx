"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");

  async function load() {
    const res = await fetch(`/api/admin/bookings?status=${status}&q=${encodeURIComponent(q)}`);
    const json = await res.json();
    setBookings(json.bookings || []);
  }
  useEffect(() => { load(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  async function update(id: string, newStatus: string) {
    await fetch("/api/admin/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: id, status: newStatus }) });
    load();
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h1 className="text-2xl font-heading font-bold">Bookings</h1>
        <a href="/api/admin/export" className="px-3 py-1.5 rounded-full bg-muted text-sm hover:bg-primary hover:text-primary-foreground">Export CSV</a>
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        <Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search" className="max-w-xs rounded-xl" />
        <Button onClick={load} className="rounded-xl bg-primary text-primary-foreground">Search</Button>
        <select value={status} onChange={(e)=>setStatus(e.target.value)} className="rounded-xl border border-border px-3 py-2 bg-background">
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="assigned">Assigned</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr><th className="p-3 text-left">ID</th><th className="p-3 text-left">Customer</th><th className="p-3 text-left">Phone</th><th className="p-3 text-left">Route</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Fare</th><th className="p-3 text-left">Action</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={String(b._id)} className="border-t border-border">
                <td className="p-3 font-mono text-xs">{String(b.bookingId)}</td>
                <td className="p-3">{String(b.customerName)}</td>
                <td className="p-3">{String(b.phone)}</td>
                <td className="p-3 capitalize text-xs">{String((b.pickup as {name:string})?.name)} → {String((b.drop as {name:string})?.name)}</td>
                <td className="p-3 capitalize">{String(b.status)}</td>
                <td className="p-3 font-bold text-primary">₹{String((b.fareBreakup as {total:number})?.total)}</td>
                <td className="p-3">
                  <select value={String(b.status)} onChange={(e)=>update(String(b.bookingId), e.target.value)} className="rounded-lg border border-border px-2 py-1 bg-background text-xs">
                    {["pending","confirmed","assigned","ongoing","completed","cancelled"].map((s)=><option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {bookings.length===0 && <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">No bookings</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
