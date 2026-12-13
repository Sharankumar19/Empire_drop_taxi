import { getBlogBySlug, getBlogPosts } from "@/lib/db/data";
import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((p: any) => ({ slug: String(p.slug) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) return {};
  return generatePageMetadata({
    title: String(post.title),
    description: String(post.excerpt),
  });
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) {
    return <div className="container mx-auto px-4 py-10"><h1 className="text-2xl font-heading font-bold">Post not found</h1></div>;
  }
  return (
    <article className="container mx-auto px-4 py-10 max-w-3xl">
      <h1 className="text-3xl font-heading font-bold mb-2">{String(post.title)}</h1>
      <p className="text-muted-foreground mb-6">{String(post.excerpt)}</p>
      <div className="whitespace-pre-wrap leading-7">{String(post.content)}</div>
    </article>
  );
}
