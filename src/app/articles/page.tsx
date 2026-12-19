import type { Metadata } from "next";
import { PostsPage } from "@/components/site/posts-page";
import { byType } from "@/data/content";
import { getPublishedPosts } from "@/lib/eaz-api";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Analysis and commentary on the Zambian economy contributed by members of the Economics Association of Zambia.",
};

export default async function ArticlesPage() {
  const live = await getPublishedPosts("article");

  return (
    <PostsPage
      title="Articles"
      lead="Analysis and commentary on economic policy in Zambia, contributed by members of the Association."
      posts={live ?? byType("article")}
      fixedType="article"
    />
  );
}
