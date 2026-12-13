"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SeoGlobal = {
  businessName: string;
  websiteUrl: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImage: string;
  googleSiteVerification: string;
  googleAnalyticsId: string;
  businessAddress: string;
  phone: string;
  email: string;
};

const defaultSeo: SeoGlobal = {
  businessName: "Empire Drop Taxi",
  websiteUrl: "",
  defaultTitle: "Empire Drop Taxi — One-way outstation cabs across Tamil Nadu",
  defaultDescription: "One-way drop taxis and outstation cabs from Cuddalore, Neyveli and across Tamil Nadu and South India.",
  defaultOgImage: "/images/editorial/hero.jpg",
  googleSiteVerification: "",
  googleAnalyticsId: "",
  businessAddress: "Cuddalore, Tamil Nadu, India",
  phone: "",
  email: "support@empiredroptaxi.in",
};

export default function AdminSeoPage() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [seo, setSeo] = useState<SeoGlobal>(defaultSeo);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    (async () => {
      const [rRes, cRes, sRes] = await Promise.all([
        fetch("/api/admin/routes", { cache: "no-store" }),
        fetch("/api/admin/cities", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      const [rj, cj, sj] = await Promise.all([rRes.json(), cRes.json(), sRes.json()]);
      setRoutes(rj.routes || []);
      setCities(cj.cities || []);
      const row = (sj.settings || []).find((x: any) => x.key === "seo_global");
      if (row?.value) {
        try { setSeo({ ...defaultSeo, ...JSON.parse(String(row.value)) }); } catch {}
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const allPages = routes.length + cities.length;
    const missingRouteTitle = routes.filter((r) => !r.metaTitle).length;
    const missingRouteDesc = routes.filter((r) => !r.metaDescription).length;
    const missingCityMeta = cities.filter((c) => !c.metaTitle || !c.metaDescription).length;
    const noindex = [...routes, ...cities].filter((x) => x.isIndexable === false).length;
    const titles = [...routes.map((r) => r.metaTitle).filter(Boolean), ...cities.map((c) => c.metaTitle).filter(Boolean)] as string[];
    const descs = [...routes.map((r) => r.metaDescription).filter(Boolean), ...cities.map((c) => c.metaDescription).filter(Boolean)] as string[];
    const dupTitles = titles.length - new Set(titles.map((t) => t.trim().toLowerCase())).size;
    const dupDescs = descs.length - new Set(descs.map((t) => t.trim().toLowerCase())).size;
    return { allPages, missingRouteTitle, missingRouteDesc, missingCityMeta, noindex, dupTitles, dupDescs };
  }, [routes, cities]);

  async function save() {
    setSaving(true);
    setNotice("");
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "seo_global", value: JSON.stringify(seo) }),
    });
    setNotice(res.ok ? "SEO settings saved." : "Could not save SEO settings.");
    setSaving(false);
  }

  return (
    <AdminShell title="SEO Management" description="Manage global SEO settings and review SEO health for routes and cities.">
      {notice && <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{notice}</div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Indexable records", stats.allPages - stats.noindex],
          ["Routes missing SEO title", stats.missingRouteTitle],
          ["Routes missing meta description", stats.missingRouteDesc],
          ["Cities missing SEO metadata", stats.missingCityMeta],
          ["Duplicate SEO titles", stats.dupTitles],
          ["Duplicate meta descriptions", stats.dupDescs],
          ["Pages marked noindex", stats.noindex],
          ["SEO config", seo.googleSiteVerification || seo.googleAnalyticsId ? "Configured" : "Needs setup"],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-border bg-white p-4">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</div>
            <div className="mt-2 text-2xl font-bold">{String(value)}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">Global SEO settings</h2>
          <p className="mt-1 text-sm text-muted-foreground">Stored in DB (`seo_global` setting). Deployment env vars should still be used for sensitive/production config.</p>
          <div className="mt-4 grid gap-3">
            {([
              ["businessName", "Business name"],
              ["websiteUrl", "Website URL (canonical domain)"],
              ["defaultTitle", "Default SEO title"],
              ["defaultDescription", "Default SEO description"],
              ["defaultOgImage", "Default OG image"],
              ["googleSiteVerification", "Google Search Console verification code"],
              ["googleAnalyticsId", "Google Analytics measurement ID (GA4)"],
              ["businessAddress", "Business address"],
              ["phone", "Phone number"],
              ["email", "Email"],
            ] as const).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-sm font-medium">{label}</label>
                <Input value={seo[key]} onChange={(e) => setSeo({ ...seo, [key]: e.target.value })} className="rounded-xl" />
              </div>
            ))}
            <Button onClick={save} disabled={saving} className="rounded-xl bg-primary text-primary-foreground">{saving ? "Saving..." : "Save SEO settings"}</Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-white p-5">
          <h2 className="font-heading text-lg font-semibold">SEO validation warnings</h2>
          <div className="mt-4 space-y-3 text-sm">
            {routes.filter((r) => !r.metaTitle || !r.metaDescription).slice(0, 10).map((r) => (
              <div key={r.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="font-medium">{r.from} → {r.to}</div>
                {!r.metaTitle && <div className="text-amber-800">Missing SEO title.</div>}
                {!r.metaDescription && <div className="text-amber-800">Missing meta description.</div>}
                {r.isIndexable === false && <div className="text-amber-800">Marked noindex.</div>}
              </div>
            ))}
            {cities.filter((c) => !c.metaTitle || !c.metaDescription).slice(0, 8).map((c) => (
              <div key={c.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="font-medium">City: {c.name}</div>
                {!c.metaTitle && <div className="text-amber-800">Missing SEO title.</div>}
                {!c.metaDescription && <div className="text-amber-800">Missing meta description.</div>}
              </div>
            ))}
            {stats.dupTitles > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Duplicate SEO titles detected: {stats.dupTitles}.</div>}
            {stats.dupDescs > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">Duplicate meta descriptions detected: {stats.dupDescs}.</div>}
          </div>
          <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium">Google preview (sample)</div>
            <div className="mt-3 text-lg text-blue-700">{seo.defaultTitle || "Page title"}</div>
            <div className="text-sm text-green-700">{(seo.websiteUrl || "https://your-domain.com").replace(/\/$/, "")}/routes/chennai-to-pondicherry</div>
            <div className="mt-1 text-sm text-muted-foreground">{seo.defaultDescription || "Meta description preview"}</div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
