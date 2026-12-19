import type { Metadata } from "next";
import { PostsPage } from "@/components/site/posts-page";
import { byType } from "@/data/content";
import { getPublishedPosts } from "@/lib/eaz-api";

export const metadata: Metadata = {
  title: "News",
  description:
    "News from the Economics Association of Zambia: summits, briefings, courtesy calls, partnerships and reports from the Secretariat.",
};

export default async function NewsPage() {
  // Published in the portal's Website content desk; seeded copy if the API is down.
  const live = await getPublishedPosts("news");

  return (
    <PostsPage
      title="News"
      lead="Reports from the Secretariat on the Association's summits, briefings, partnerships and engagements."
      posts={live ?? byType("news")}
      fixedType="news"
    />
  );
}
