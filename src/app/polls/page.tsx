import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, GREEN_BAR } from "@/components/site/section-heading";

export const metadata: Metadata = {
  title: "Polls",
  description:
    "Open polls from the Economics Association of Zambia — share your view on current economic questions.",
};

const API_URL = (
  process.env.NEXT_PUBLIC_EAZ_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api"
).replace(/\/+$/, "");

type Poll = {
  slug: string;
  question: string;
  description: string | null;
  totalVotes: number;
};

async function openPolls(): Promise<Poll[]> {
  try {
    const response = await fetch(`${API_URL}/polls`, { next: { revalidate: 30 } });
    if (!response.ok) return [];
    return (await response.json()) as Poll[];
  } catch {
    return [];
  }
}

export default async function PollsPage() {
  const polls = await openPolls();

  return (
    <>
      <PageHeader
        title="Polls"
        lead="Open questions the Association has put to members and the public. One vote per person, and the result is shown once you have voted."
      />

      <section className="bg-[#F6F8F6] py-14 lg:py-20">
        <div className="container-page">
          {polls.length === 0 ? (
            <div className={`${CARD} p-8`}>
              <h2 className="text-[22px] font-bold text-ink">No poll is open right now</h2>
              <p className="mt-2 max-w-2xl text-[16.5px] leading-relaxed text-[#4b5563]">
                Polls appear here when the Secretariat publishes one. Links are also posted on the
                Association&apos;s social media pages.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {polls.map((poll) => (
                <article key={poll.slug} className={`${CARD} flex flex-col`}>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                      {poll.totalVotes} vote{poll.totalVotes === 1 ? "" : "s"} so far
                    </p>
                    <h2 className="mt-2 text-[20px] font-bold leading-snug text-ink">{poll.question}</h2>
                    {poll.description ? (
                      <p className="mt-2 text-[15.5px] leading-relaxed text-[#4b5563]">{poll.description}</p>
                    ) : null}
                    <Link
                      href={`/polls/${poll.slug}`}
                      className="mt-5 inline-flex w-fit items-center bg-brand px-5 py-2.5 text-[14px] font-bold text-white transition-colors hover:bg-brand-dark"
                    >
                      Vote now
                    </Link>
                  </div>
                  <div className={GREEN_BAR} />
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
