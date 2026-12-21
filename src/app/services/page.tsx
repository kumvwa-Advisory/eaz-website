import type { Metadata } from "next";
import { PostsPage } from "@/components/site/posts-page";
import { getPublishedPosts } from "@/lib/eaz-api";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Research, data collection, consultancy and other work the Economics Association of Zambia offers to organisations.",
};

export default async function ServicesPage() {
  const live = await getPublishedPosts("service");

  return (
    <PostsPage
      title="Services"
      lead="Research, data collection, consultancy and other work the Association offers to organisations."
      posts={live ?? []}
      fixedType="service"
    />
  );
}
