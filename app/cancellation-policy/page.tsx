import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Cancellation Policy | Empire Drop Taxi",
  description:
    "Cancel as early as possible. Contact our team on phone/WhatsApp. Refunds depend on timing and are explained at confirmation.",
});
export default function CancellationPage() {
  return <div className="container mx-auto px-4 py-10 max-w-3xl"><h1 className="text-3xl font-heading font-bold mb-4">Cancellation Policy</h1><p className="text-muted-foreground leading-7">Cancel as early as possible. Contact our team on phone/WhatsApp. Refunds depend on timing and are explained at confirmation.</p></div>;
}
