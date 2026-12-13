import type { MetadataRoute } from "next";
import { getRoutes, getCities, getBlogPosts } from "@/lib/db/data";
import { serviceLocations } from "@/lib/locations";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

function abs(path: string) {
  return new URL(path.startsWith("/") ? path : `/${path}`, site.url).toString();
}

function isIndexable(value: unknown) {
  return value !== false && value !== 0 && value !== "0";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [routes, cities, posts] = await Promise.all([getRoutes(), getCities(), getBlogPosts()]);
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: abs("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: abs("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: abs("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: abs("/booking"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: abs("/rates"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/routes"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/cities"), lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: abs("/privacy-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: abs("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: abs("/cancellation-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const locationPages: MetadataRoute.Sitemap = serviceLocations.map((l) => ({
    url: abs(`/taxi-service-in/${l.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: l.slug === "cuddalore" ? 0.9 : 0.7,
  }));

  const routePages: MetadataRoute.Sitemap = (routes as any[])
    .filter((r) => r?.slug && isIndexable(r.isIndexable) && r.isActive !== false)
    .map((r) => ({
      url: abs(`/routes/${r.slug}`),
      lastModified: r.updatedAt ? new Date(r.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const cityPages: MetadataRoute.Sitemap = (cities as any[])
    .filter((c) => c?.slug && isIndexable(c.isIndexable) && c.isActive !== false)
    .map((c) => ({
      url: abs(`/city/${c.slug}`),
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const blogPages: MetadataRoute.Sitemap = (posts as any[])
    .filter((p) => p?.slug && p.published !== false)
    .map((p) => ({
      url: abs(`/blog/${p.slug}`),
      lastModified: p.updatedAt ? new Date(p.updatedAt) : p.createdAt ? new Date(p.createdAt) : now,
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  // Deduplicate by URL.
  const seen = new Set<string>();
  return [...staticPages, ...locationPages, ...routePages, ...cityPages, ...blogPages].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
