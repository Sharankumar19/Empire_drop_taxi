import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Privacy Policy | Empire Drop Taxi",
  description:
    "We collect only the information needed to process your booking: name, mobile number, email, trip details. We do not sell your data. Contact support@empiredroptaxi.in for data removal requests.",
});
export default function PrivacyPage() {
  return <div className="container mx-auto px-4 py-10 max-w-3xl prose"><h1 className="text-3xl font-heading font-bold mb-4">Privacy Policy</h1><p className="text-muted-foreground leading-7">We collect only the information needed to process your booking: name, mobile number, email, trip details. We do not sell your data. Contact support@empiredroptaxi.in for data removal requests.</p></div>;
}
