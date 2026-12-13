import { site } from "@/lib/site";

export function localBusinessSchema() {
  const sameAs = [site.googleBusinessUrl].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${site.url}/#localbusiness`,
    name: site.name,
    url: site.url,
    image: `${site.url}/images/editorial/hero.jpg`,
    telephone: site.phoneDisplay || undefined,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Cuddalore",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    areaServed: ["Cuddalore", "Neyveli", "Panruti", "Chidambaram", "Villupuram", "Puducherry", "Tamil Nadu"],
    openingHours: "Mo-Su 00:00-23:59",
    priceRange: "₹₹",
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: site.email,
    telephone: site.phoneDisplay || undefined,
    logo: `${site.url}/icon.png`,
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
  };
}

export function breadcrumbSchema(items: Array<{ name: string; item: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item.startsWith("http") ? item.item : `${site.url}${item.item}`,
    })),
  };
}

export function serviceSchema(input: { name: string; description: string; url: string; areaServed?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    serviceType: "Taxi service",
    provider: { "@type": "LocalBusiness", name: site.name, url: site.url },
    areaServed: (input.areaServed || ["Tamil Nadu"]).map((name) => ({ "@type": "Place", name })),
    url: input.url.startsWith("http") ? input.url : `${site.url}${input.url}`,
  };
}

export function faqSchema(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
