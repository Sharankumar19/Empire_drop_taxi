import { getBlogPosts } from "@/lib/db/data";
import Link from "next/link";
import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata({
  title: "Blog | Empire Drop Taxi",
  description:
    "Read blog posts about one-way drop taxis, outstation cab travel, fare tips and travel advice from Empire Drop Taxi. covering Cuddalore, Neyveli and Tamil Nadu.",
});

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-heading font-bold mb-6">Blog</h1>
      {posts.length === 0 && <p className="text-muted-foreground">No posts yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p: any) => (
          <Link key={String(p.slug)} href={`/blog/${p.slug}`} className="rounded-2xl border border-border bg-card p-4 hover:shadow-md transition-all">
            <h2 className="font-heading font-bold">{String(p.title)}</h2>
            <p className="text-sm text-muted-foreground mt-2">{String(p.excerpt)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
