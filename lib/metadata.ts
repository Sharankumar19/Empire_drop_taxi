import type { Metadata } from "next";
import { site } from "@/lib/site";

export const siteInfo = {
  name: site.name,
  shortName: site.shortName,
  tagline: site.tagline,
  description: site.description,
  url: site.url,
  email: site.email,
  whatsapp: site.whatsapp,
  googleBusinessUrl: site.googleBusinessUrl,
} as const;

export function absoluteUrl(path = "/") {
  return new URL(path.startsWith("/") ? path : `/${path}`, site.url).toString();
}

export function generatePageMetadata(overrides: {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  robots?: Metadata["robots"];
  openGraph?: {
    images?: { url: string; width: number; height: number; alt: string }[];
    [key: string]: unknown;
  };
  twitter?: {
    images?: string[];
    [key: string]: unknown;
  };
}): Metadata {
  const title = overrides.title ?? `${site.name} | ${site.tagline}`;
  const description = overrides.description ?? site.description;
  const canonical = overrides.canonical ?? "/";

  return {
    metadataBase: new URL(site.url),
    title,
    description,
    ...(overrides.keywords?.length ? { keywords: overrides.keywords } : {}),
    alternates: { canonical },
    robots: overrides.robots ?? { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: site.name,
      title,
      description,
      images: overrides.openGraph?.images ?? [
        {
          url: "/images/editorial/hero.jpg",
          width: 2400,
          height: 1400,
          alt: "A car on an open highway in South India",
        },
      ],
      ...(overrides.openGraph ?? {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: overrides.twitter?.images ?? ["/images/editorial/hero.jpg"],
      ...(overrides.twitter ?? {}),
    },
  };
}

export const defaultMetadata = generatePageMetadata({
  title: "Empire Drop Taxi — One-way outstation cabs across Tamil Nadu",
  description: site.description,
});
