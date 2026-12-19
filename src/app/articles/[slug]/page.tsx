import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostDetail } from "@/components/site/post-detail";
import { byType, postBySlug } from "@/data/content";
import { getPublishedPost } from "@/lib/eaz-api";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return byType("article").map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const live = await getPublishedPost("article", slug);
  const post = live.post ?? (live.reachable ? null : postBySlug(slug));
  if (!post) return { title: "Article not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function ArticleItemPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const live = await getPublishedPost("article", slug);
  const post = live.post ?? (live.reachable ? null : postBySlug(slug));
  if (!post || post.type !== "article") notFound();

  return <PostDetail post={post} />;
}
