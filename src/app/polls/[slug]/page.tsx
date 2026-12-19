import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { PollBallot } from "@/components/site/poll-ballot";

export const metadata: Metadata = {
  title: "Poll",
  description: "Have your say on an issue the Economics Association of Zambia is asking about.",
};

type Props = { params: Promise<{ slug: string }> };

export default async function PollPage({ params }: Props) {
  const { slug } = await params;

  return (
    <>
      <PageHeader
        title="Have your say"
        parents={[{ label: "Polls", href: "/polls" }]}
        lead="The Association asks members and the public for a view on a current economic question. One vote per person."
      />

      <section className="bg-[#F6F8F6] py-12 lg:py-16">
        <div className="container-page max-w-3xl">
          <PollBallot slug={slug} />
        </div>
      </section>
    </>
  );
}
