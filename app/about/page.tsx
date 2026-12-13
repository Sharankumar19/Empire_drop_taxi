import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "About Empire Drop Taxi | One-way Drop Cab Service Explained",
  description:
    "Learn about Empire Drop Taxi's one-way drop cab service. We believe you should pay only for the way you go — no return fare, no hidden charges. Verified drivers, transparent pricing, and 24x7 support make your journey comfortable and stress-free.",
});
export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <h1 className="text-3xl font-heading font-bold mb-4">About Empire Drop Taxi</h1>
      <p className="leading-7 text-muted-foreground">
        Empire Drop Taxi is a one-way drop taxi and outstation cab booking platform serving Tamil Nadu and South India.
        We believe you should pay only for the way you go — no return fare, no hidden charges. Verified drivers,
        transparent pricing, and 24x7 support make your journey comfortable and stress-free.
      </p>
      <p className="leading-7 text-muted-foreground mt-4">
        Tagline: &ldquo;One way. One fair price.&rdquo;
      </p>
    </div>
  );
}
