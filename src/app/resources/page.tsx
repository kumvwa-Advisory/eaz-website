import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowWedgeButton } from "@/components/site/button-wedge";
import { HeadingRule, SectionHeading } from "@/components/site/section-heading";
import {
  ANNUAL_STATEMENTS,
  PODCAST_EPISODES,
  RESOURCES,
  type AnnualItem,
  type Resource,
} from "@/data/resources";
import { ORG } from "@/data/site";
import { EAZ_API_URL, getPublishedJournal, journalArticlePath } from "@/lib/eaz-api";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Download notices, nomination forms, newsletters, papers and other documents published by the Economics Association of Zambia.",
};

function DownloadIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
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
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="group flex flex-col bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-brand">
            {resource.group}
          </p>
          <span className="grid h-10 w-9 shrink-0 place-items-center border border-[#dfe5da] bg-white text-[#111827]">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M7 3h7l5 5v13H7z" />
              <path d="M14 3v5h5" />
              <path d="M10.5 13h5M10.5 16.5h5" />
            </svg>
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 min-h-[3.1rem] text-[20px] font-bold leading-snug text-ink lg:text-[22px]">
          {resource.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[16px] leading-[1.65] text-[#4b5563]">
          {resource.description}
        </p>

        <div className="mt-auto pt-5">
          <p className="text-[13.5px] font-medium text-muted">
            {resource.date} &middot; {resource.meta}
          </p>
          <a
            href={resource.file}
            download
            className="mt-3 inline-flex w-fit items-center gap-2 bg-brand px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-colors hover:bg-brand-dark"
          >
            <DownloadIcon />
            Download PDF
          </a>
        </div>
      </div>

    </article>
  );
}

function AnnualCard({ item }: { item: AnnualItem }) {
  const coming = item.status === "coming";

  return (
    <article className="flex h-full flex-col bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[30px] font-black leading-none text-[#111827]">{item.year}</span>
        <span className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${
          coming ? "bg-[#f1f3f5] text-[#6c757d]" : "bg-brand-tint text-brand-dark"
        }`}>
          {coming ? "Coming" : "Published"}
        </span>
      </div>
      <h3 className="mt-3 line-clamp-2 min-h-[3.1rem] text-[19px] font-bold leading-snug text-ink">{item.title}</h3>
      <p className="mt-2 line-clamp-2 text-[16px] leading-[1.6] text-[#4b5563]">{item.description}</p>
      <div className="mt-auto pt-5">
        {coming || !item.file ? (
          <p className="text-[14px] font-semibold text-[#8a8f98]">{item.meta}</p>
        ) : (
          <a
            href={item.file}
            download
            className="inline-flex w-fit items-center gap-2 bg-brand px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-colors hover:bg-brand-dark"
          >
            <DownloadIcon />
            Download PDF
          </a>
        )}
      </div>
    </article>
  );
}

const formatDate = (value: string | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default async function ResourcesPage() {
  const journal = await getPublishedJournal();

  return (
    <>
      {/* ── Hero band — photo behind the title, like the home page ── */}
      <section className="relative isolate overflow-hidden">
        <Image
          src="/images/boardroom.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[#111827]/85" />

        <div className="container-page relative py-20 lg:py-28">
          <p className="text-[14px] font-bold uppercase tracking-[0.16em] text-brand-bright">
            Resources
          </p>
          <h1 className="mt-3 max-w-[860px] text-[40px] font-bold leading-[1.1] text-white lg:text-[58px]">
            Download the Association&rsquo;s documents
          </h1>
          <HeadingRule light className="mt-5" />
          <p className="mt-6 max-w-[720px] text-[18px] leading-[1.8] text-white/85 lg:text-[20px]">
            General meeting notices, nomination forms, newsletters and economic papers — all in one
            place, free to download.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <ArrowWedgeButton href="#documents">Browse documents</ArrowWedgeButton>
            <p className="text-[16px] font-medium text-white/75">
              {RESOURCES.length} documents &middot; PDF format
            </p>
          </div>
        </div>
      </section>

      {/* ── The library: annual statements and publications by year ── */}
      <section className="border-t-2 border-brand bg-[#F6F8F6] py-16 lg:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Library"
            title="Annual statements & publications"
            note="The Association's annual statements are filed by year. Each statement sets out the audited accounts, the membership report and the programme of work approved at the AGM."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ANNUAL_STATEMENTS.map((item) => (
              <AnnualCard key={item.year} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Podcast episodes ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-24">
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative">
          <SectionHeading
            eyebrow="Listen"
            title="The EAZ podcast"
            note="Conversations with members, researchers and policymakers. Episodes are linked to the platform that hosts them — nothing is copied onto this site."
          />

          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {PODCAST_EPISODES.map((episode) => (
              <li key={episode.title} className="flex flex-col bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                  {episode.duration}
                </p>
                <h3 className="mt-2 text-[19px] font-bold leading-snug text-ink">{episode.title}</h3>
                <p className="mt-2 flex-1 text-[16px] leading-[1.6] text-[#4b5563]">{episode.description}</p>
                <a
                  href={episode.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-2 text-[15px] font-bold text-brand transition-colors hover:text-brand-dark"
                >
                  Listen to the episode
                  <span aria-hidden>&rarr;</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Published journal articles ── */}
      <section id="journal" className="scroll-mt-32 bg-[#F6F8F6] py-16 lg:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Journal"
            title="Published journal articles"
            note="Articles accepted by the Editorial Board and published in the EAZ Journal. Each is distributed as a branded PDF for members and the public."
          />

          {journal.length === 0 ? (
            <div className="mt-10 bg-white p-8 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
              <h3 className="text-[20px] font-bold text-ink">No articles have been published yet</h3>
              <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-[#4b5563]">
                Published articles are filed here automatically. Members submit journal articles from
                the portal, where the Editorial Board reviews them before publication.
              </p>
            </div>
          ) : (
            <ul className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
              {journal.map((article) => (
                <li
                  key={article.id}
                  className="flex h-full flex-col bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5 lg:p-7"
                >
                  <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                    {[article.volume ? `Vol. ${article.volume}` : null, article.issue ? `Issue ${article.issue}` : null, formatDate(article.publishedAt)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-[20px] font-bold leading-snug text-ink lg:text-[22px]">
                    <Link
                      href={journalArticlePath(article)}
                      className="transition-colors hover:text-brand"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-[14.5px] font-semibold leading-relaxed text-[#111827]">
                    {article.authors}
                  </p>
                  {article.abstract ? (
                    <p className="mt-3 line-clamp-4 text-[15.5px] leading-[1.65] text-[#4b5563]">
                      {article.abstract}
                    </p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[#eef0ee] pt-5">
                    <Link
                      href={journalArticlePath(article)}
                      className="inline-flex w-fit items-center gap-2 bg-brand px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-colors hover:bg-brand-dark"
                    >
                      Read full article <span aria-hidden>→</span>
                    </Link>
                    <a
                      href={`${EAZ_API_URL}/journal/${encodeURIComponent(article.slug ?? article.id)}/file`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-fit items-center gap-2 border border-[#dcdcdc] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#111827] transition-colors hover:border-brand hover:text-brand"
                    >
                      <DownloadIcon />
                      PDF
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ── Document library ── */}
      <section id="documents" className="scroll-mt-32 bg-[#F6F8F6] py-16 lg:py-24">
        <div className="container-page">
          <SectionHeading
            title="Document library"
            note="Every document below is published as a PDF. Where a document accompanies a notice or article, the same file is attached to that page as well."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {RESOURCES.map((resource) => (
              <ResourceCard key={resource.file} resource={resource} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How to use the library — wave texture + green-bordered checklist ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-24">
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="text-[34px] font-bold leading-[1.15] text-[#111827] lg:text-[42px]">
              Working with our documents
            </h2>
            <HeadingRule />
            <p className="mt-6 max-w-[580px] text-[17px] leading-[1.8] text-[#4b5563] lg:text-[18px]">
              Forms and notices are the official record of the Association&rsquo;s governance. Before
              you submit anything, check that you are working from the current version on this page.
            </p>
            <div className="mt-8">
              <ArrowWedgeButton href="/contact-us">Ask the Secretariat</ArrowWedgeButton>
            </div>
          </div>

          <div className="rounded-[2px] border-2 border-brand-bright bg-white p-8">
            <ul className="space-y-6">
              {[
                { bold: "Download and keep the file", rest: " — links open the PDF published with the related notice." },
                { bold: "Complete forms in full", rest: " and attach the documents each notice requires." },
                { bold: "Meet the stated deadline", rest: " — late submissions may not be considered." },
                { bold: "Confirm before you send", rest: " by calling the Secretariat on " + ORG.phone + "." },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1.5 h-3.5 w-3.5 shrink-0 border-2 border-brand-bright" aria-hidden />
                  <p className="text-[18px] leading-[1.6] text-[#4b4f58]">
                    <strong className="font-bold text-[#111827]">{item.bold}</strong>
                    {item.rest}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── CTA band ── */}
      <section className="bg-gradient-to-br from-brand to-[#2db800] py-14 lg:py-16">
        <div className="container-page flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[30px] font-bold leading-tight text-white lg:text-[38px]">
              Looking for another document?
            </h2>
            <HeadingRule light accent="white" />
            <p className="mt-5 max-w-[640px] text-[18px] leading-[1.7] text-white/85">
              Older circulars, summit reports and research publications can be requested from the
              Secretariat, who will send them to you directly.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href={`mailto:${ORG.email}`}
              className="inline-flex items-center gap-2 bg-white px-7 py-3.5 text-[16px] font-bold text-brand-dark transition-colors hover:bg-brand-tint"
            >
              <DownloadIcon className="h-4 w-4" />
              {ORG.email}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
