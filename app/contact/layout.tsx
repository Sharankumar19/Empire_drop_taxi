import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Empire Drop Taxi | Cuddalore & Neyveli Taxi Booking",
  description:
    "Contact Empire Drop Taxi for one-way drops, outstation cabs and airport transfers in Cuddalore, Neyveli and across Tamil Nadu. Call, WhatsApp or send an enquiry.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Empire Drop Taxi",
    description:
      "Call or WhatsApp the Empire travel desk for taxi bookings in Cuddalore, Neyveli and across Tamil Nadu.",
    url: `${site.url}/contact`,
    siteName: site.name,
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
