"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) { setError("Invalid credentials"); return; }
    router.push("/admin");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-lg space-y-4">
        <h1 className="text-2xl font-heading font-bold">Admin login</h1>
        <div><Label>Email</Label><Input value={email} onChange={(e)=>setEmail(e.target.value)} type="email" className="mt-1 rounded-xl" /></div>
        <div><Label>Password</Label><Input value={password} onChange={(e)=>setPassword(e.target.value)} type="password" className="mt-1 rounded-xl" /></div>
        {error && <p className="text-destructive text-sm">{error}</p>}
        <Button type="submit" disabled={loading} className="w-full rounded-2xl bg-primary text-primary-foreground">{loading?"Signing in...":"Sign in"}</Button>
        <p className="text-xs text-muted-foreground">Authorized personnel only.</p>
      </form>
    </div>
  );
}
