import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { CARD } from "@/components/site/section-heading";
import { EAZ_API_URL, getPublishedJournalArticle } from "@/lib/eaz-api";

type Params = { slug: string };

const formatDate = (value: string | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedJournalArticle(slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.abstract };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const article = await getPublishedJournalArticle(slug);
  if (!article) notFound();

  const fileUrl = `${EAZ_API_URL}/journal/${encodeURIComponent(article.slug ?? slug)}/file`;
  const meta = [
    article.volume ? `Vol. ${article.volume}` : null,
    article.issue ? `Issue ${article.issue}` : null,
    formatDate(article.publishedAt),
    article.doi ? `DOI: ${article.doi}` : null,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        title={article.title}
        parents={[{ label: "Resources", href: "/resources" }]}
        lead={article.authors}
      />

      <section className="bg-[#F6F8F6] py-12 lg:py-16">
        <div className="container-page">
          <article className="mx-auto max-w-[1000px]">
            {meta.length > 0 ? (
              <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand">
                {meta.join(" · ")}
              </p>
            ) : null}

            {article.abstract ? (
              <div className="mt-6 border-b border-[#e3e7e3] pb-7">
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                  Abstract
                </p>
                <p className="mt-2 text-[17.5px] leading-[1.8] text-[#4b5563]">
                  {article.abstract}
                </p>
              </div>
            ) : null}

            {article.body ? (
              <div
                className="journal-body mt-8"
                dangerouslySetInnerHTML={{ __html: article.body }}
              />
            ) : (
              <div className={`${CARD} mt-8 p-6 sm:p-7`}>
                <p className="text-[16.5px] leading-[1.75] text-[#4b5563]">
                  The full article is available in the PDF version. Use the button below to open
                  it.
                </p>
              </div>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[#e8ebe8] pt-6">
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-brand px-5 py-3 text-[15px] font-semibold text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-colors hover:bg-brand-dark"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M12 3.5v11M7.5 10 12 14.5 16.5 10" />
                  <path d="M4.5 19.5h15" />
                </svg>
                Download PDF
              </a>
              <Link
                href="/resources#journal"
                className="text-[15px] font-semibold text-brand transition-colors hover:text-brand-dark"
              >
                &larr; All journal articles
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
