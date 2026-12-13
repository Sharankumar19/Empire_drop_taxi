import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Terms & Conditions | Empire Drop Taxi",
  description:
    "Review the terms and conditions for Empire Drop Taxi bookings. Fares are indicative and confirmed by our team. Toll, parking and permit charges are extra. Pay to driver after trip.",
});
export default function TermsPage() {
  return <div className="container mx-auto px-4 py-10 max-w-3xl"><h1 className="text-3xl font-heading font-bold mb-4">Terms & Conditions</h1><p className="text-muted-foreground leading-7">By using Empire Drop Taxi you agree to our booking terms. Fares are indicative and confirmed by our team. Toll, parking and permit are extra. Pay to driver after trip.</p></div>;
}
