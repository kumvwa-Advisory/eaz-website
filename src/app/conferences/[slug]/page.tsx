import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostDetail } from "@/components/site/post-detail";
import { byType, postBySlug } from "@/data/content";
import { getPublishedPost } from "@/lib/eaz-api";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return byType("conference").map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const live = await getPublishedPost("conference", slug);
  const post = live.post ?? (live.reachable ? null : postBySlug(slug));
  if (!post) return { title: "Conference not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function ConferencePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const live = await getPublishedPost("conference", slug);
  const post = live.post ?? (live.reachable ? null : postBySlug(slug));
  if (!post || post.type !== "conference") notFound();

  return <PostDetail post={post} />;
}
