import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD } from "@/components/site/section-heading";
import { byType, EVENTS, SECTION, type Post, type PostType } from "@/data/content";
import { RESOURCES } from "@/data/resources";
import { getPublishedJournal, getPublishedPosts, journalArticlePath } from "@/lib/eaz-api";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search news, articles, notices, resources and pages on the Economics Association of Zambia website.",
};

type SearchResult = {
  title: string;
  href: string;
  kind: string;
  date?: string;
  text: string;
  /** Direct file links open the PDF instead of a page. */
  download?: boolean;
};

type IndexedResult = SearchResult & { score: number };

const KIND_LABEL: Record<PostType, string> = {
  news: "News",
  article: "Article",
  notice: "Notice",
  conference: "Conference",
  store: "Store",
  service: "Service",
};

const STATIC_PAGES: { title: string; href: string; kind: string; text: string }[] = [
  {
    title: "Home",
    href: "/",
    kind: "Page",
    text: "Economics Association of Zambia — promoting professionalism, economic research and policy dialogue since the 1960s. Membership, summits, events, news and insights.",
  },
  {
    title: "About Us",
    href: "/about-us",
    kind: "Page",
    text: "Who we are: vision, mission, goals and values of the Association, and our leadership.",
  },
  {
    title: "History & Past Committees",
    href: "/about-us/history",
    kind: "Page",
    text: "The history of the Economics Association of Zambia and the leadership of past committees and terms.",
  },
  {
    title: "Executive Committee",
    href: "/about-us/executive",
    kind: "Page",
    text: "The current Executive Committee: president, vice president, national secretary, treasurer and committee members.",
  },
  {
    title: "Membership — Classes & Benefits",
    href: "/membership",
    kind: "Page",
    text: "Classes of membership — Economist, Associate, Corporate, International Organisation, Junior, Senior and Student — benefits of membership, fees and how to apply.",
  },
  {
    title: "Register — Create an Account",
    href: "/members/register",
    kind: "Page",
    text: "Create an account to apply for EAZ membership, then complete the membership application online.",
  },
  {
    title: "Member Login",
    href: "/members/login",
    kind: "Page",
    text: "Sign in to the EAZ member portal to manage your membership, subscriptions, opportunities and documents.",
  },
  {
    title: "News",
    href: "/news",
    kind: "Section",
    text: "News from the Secretariat: summits, briefings, courtesy calls, partnerships and reports.",
  },
  {
    title: "Articles",
    href: "/articles",
    kind: "Section",
    text: "Analysis and commentary on the Zambian economy and economic policy, contributed by members and authors.",
  },
  {
    title: "Notices",
    href: "/notices",
    kind: "Section",
    text: "Notices, annual general meeting announcements, circulars and calls for nominations.",
  },
  {
    title: "Calendar of Events",
    href: "/calendar",
    kind: "Section",
    text: "Upcoming EAZ events, summits, policy dialogues, workshops, the AGM and the gala dinner.",
  },
  {
    title: "Conferences",
    href: "/conferences",
    kind: "Section",
    text: "EAZ conferences and the National Economic Summit — dates, venues and details.",
  },
  {
    title: "Resources — Document Library",
    href: "/resources",
    kind: "Section",
    text: "Download notices, nomination forms, newsletters, annual statements, journal articles, papers and podcast episodes.",
  },
  {
    title: "Store",
    href: "/store",
    kind: "Section",
    text: "EAZ publications and store items.",
  },
  {
    title: "Polls",
    href: "/polls",
    kind: "Section",
    text: "Polls and surveys of EAZ members.",
  },
  {
    title: "Contact Us",
    href: "/contact-us",
    kind: "Page",
    text: "Contact the EAZ Secretariat in Lusaka: phone +260 770 537 400, email secretariat@eaz.org.zm, Chitemene Road, Northmead.",
  },
  {
    title: "Privacy Policy",
    href: "/privacy",
    kind: "Page",
    text: "How the Economics Association of Zambia handles your personal information.",
  },
];

/** Lower-case, strip accents so "courtesy" matches "Courtesy". */
const normalise = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const termsOf = (query: string): string[] =>
  normalise(query)
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

const matches = (haystack: string, terms: string[]): boolean => {
  const text = normalise(haystack);
  return terms.every((term) => text.includes(term));
};

const scoreOf = (title: string, terms: string[]): number =>
  matches(title, terms) ? 2 : 1;

/** A short readable excerpt around the first match. */
function snippetOf(candidates: string[], terms: string[]): string {
  const list = candidates.map((text) => text.replace(/\s+/g, " ").trim()).filter(Boolean);
  const pick =
    list.find((text) => terms.some((term) => normalise(text).includes(term))) ?? list[0] ?? "";
  if (pick.length <= 200) return pick;

  const lower = normalise(pick);
  let at = -1;
  for (const term of terms) {
    const index = lower.indexOf(term);
    if (index !== -1 && (at === -1 || index < at)) at = index;
  }
  const start = at > 80 ? at - 80 : 0;
  const body = pick.slice(start, start + 200).trim();
  return `${start > 0 ? "…" : ""}${body}${start + 200 < pick.length ? "…" : ""}`;
}

async function postsFor(type: PostType): Promise<Post[]> {
  const live = await getPublishedPosts(type);
  return live ?? byType(type);
}

async function buildResults(terms: string[]): Promise<SearchResult[]> {
  const [news, articles, notices, conferences, store, services, journal] = await Promise.all([
    postsFor("news"),
    postsFor("article"),
    postsFor("notice"),
    postsFor("conference"),
    postsFor("store"),
    postsFor("service"),
    getPublishedJournal(50),
  ]);

  const results: IndexedResult[] = [];
  const add = (result: SearchResult, haystack: string) => {
    if (!matches(haystack, terms)) return;
    results.push({ ...result, score: scoreOf(result.title, terms) });
  };

  // News, articles, notices and the other content sections (live, with seeded fallback).
  for (const post of [...news, ...articles, ...notices, ...conferences, ...store, ...services]) {
    add(
      {
        title: post.title,
        href: `${SECTION[post.type].href}/${post.slug}`,
        kind: KIND_LABEL[post.type],
        date: post.date,
        text: snippetOf([post.excerpt, ...(post.body ?? [])], terms),
      },
      [post.title, post.excerpt, post.author, ...(post.body ?? [])].join(" "),
    );
  }

  // Events.
  for (const event of EVENTS) {
    add(
      {
        title: event.title,
        href: "/calendar",
        kind: "Event",
        date: event.date,
        text: snippetOf([event.summary, `${event.venue}`], terms),
      },
      [event.title, event.summary, event.venue, event.dates, event.status].join(" "),
    );
  }

  // Published journal articles.
  for (const article of journal) {
    add(
      {
        title: article.title,
        href: journalArticlePath(article),
        kind: "Journal article",
        text: snippetOf([article.abstract, article.authors], terms),
      },
      [article.title, article.abstract, article.authors, article.volume ?? "", article.issue ?? ""].join(" "),
    );
  }

  // Document library — results open the PDF directly.
  for (const resource of RESOURCES) {
    add(
      {
        title: resource.title,
        href: resource.file,
        kind: "Document",
        date: resource.date,
        text: snippetOf([resource.description], terms),
        download: true,
      },
      [resource.title, resource.description, resource.group, resource.meta].join(" "),
    );
  }

  // Website pages and sections.
  for (const page of STATIC_PAGES) {
    add(
      {
        title: page.title,
        href: page.href,
        kind: page.kind,
        text: snippetOf([page.text], terms),
      },
      [page.title, page.text].join(" "),
    );
  }

  // Title matches first; otherwise keep the natural order above.
  return results.sort((a, b) => b.score - a.score);
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0 || !text) return <>{text}</>;
  const pattern = terms
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const parts = text.split(new RegExp(`(${pattern})`, "gi"));
  return (
    <>
      {parts.map((part, index) =>
        terms.some((term) => normalise(part) === term) ? (
          <mark key={index} className="bg-brand-tint px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

const SUGGESTIONS = [
  { label: "News", href: "/news" },
  { label: "Articles", href: "/articles" },
  { label: "Resources", href: "/resources" },
  { label: "Membership", href: "/membership" },
  { label: "Contact Us", href: "/contact-us" },
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (raw ?? "").trim();
  const terms = termsOf(query);
  const results = terms.length > 0 ? (await buildResults(terms)).slice(0, 60) : [];

  const inputClass =
    "w-full border-2 border-[#dedede] bg-white px-4 py-3 text-[16px] text-ink placeholder:text-muted outline-none focus:border-[#dedede] focus:outline-none";

  return (
    <>
      <PageHeader
        title="Search"
        lead={
          query
            ? `Results for “${query}”`
            : "Search news, articles, notices, resources and pages across the EAZ website."
        }
      />

      <section className="waves-bg relative isolate overflow-hidden py-14 lg:py-20">
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative">
          <form action="/search" method="get" role="search" className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="search-page-input" className="sr-only">
              Search the website
            </label>
            <input
              id="search-page-input"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search news, articles, notices, resources and pages"
              autoComplete="off"
              autoFocus={Boolean(query)}
              className={`${inputClass} flex-1`}
            />
            <button
              type="submit"
              className="shrink-0 bg-brand px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-brand-dark"
            >
              Search
            </button>
          </form>

          {!query ? (
            <div className={`${CARD} mt-8 p-6 sm:p-8`}>
              <h2 className="text-[22px] font-bold text-ink">What would you like to find?</h2>
              <p className="mt-2 max-w-2xl text-[16px] leading-[1.7] text-[#4b5563]">
                Type a word or name above. You can search news, articles, notices, events, journal
                articles, documents and website pages. For example: summit, AGM, membership,
                fintech or budget.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {SUGGESTIONS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border border-[#cfcfcf] px-4 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className={`${CARD} mt-8 p-6 sm:p-8`}>
              <h2 className="text-[22px] font-bold text-ink">No results for “{query}”</h2>
              <p className="mt-2 max-w-2xl text-[16px] leading-[1.7] text-[#4b5563]">
                Check the spelling, use a shorter word or try another term. You can also browse the
                sections below.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {SUGGESTIONS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border border-[#cfcfcf] px-4 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <>
              <p className="mt-6 text-[15px] font-medium text-[#4b5563]" role="status">
                {results.length} {results.length === 1 ? "result" : "results"} for “{query}”
              </p>

              <ul className="mt-5 flex flex-col gap-5">
                {results.map((result) => (
                  <li
                    key={`${result.kind}-${result.href}-${result.title}`}
                    className={`${CARD} flex flex-col p-5 sm:p-6`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="bg-brand px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white">
                        {result.kind}
                      </span>
                      {result.date ? (
                        <span className="text-[14px] font-medium text-[#4b5563]">{result.date}</span>
                      ) : null}
                    </div>

                    <h2 className="mt-2.5 text-[20px] font-bold leading-snug text-ink">
                      {result.download ? (
                        <a
                          href={result.href}
                          download
                          className="transition-colors hover:text-brand"
                        >
                          <Highlight text={result.title} terms={terms} />
                        </a>
                      ) : (
                        <Link href={result.href} className="transition-colors hover:text-brand">
                          <Highlight text={result.title} terms={terms} />
                        </Link>
                      )}
                    </h2>

                    {result.text ? (
                      <p className="mt-2 text-[16px] leading-[1.65] text-[#4b5563]">
                        <Highlight text={result.text} terms={terms} />
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
