import Link from "next/link";
import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Page not found | Empire Drop Taxi",
  description: "The page you are looking for does not exist. Go home to explore our taxi services.",
});

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">🚕</div>
      <h1 className="text-3xl font-heading font-bold mb-2">Lost taxi!</h1>
      <p className="text-muted-foreground mb-6">This page took a wrong turn.</p>
      <Link href="/" className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 font-bold inline-block">Go home</Link>
    </div>
  );
}
