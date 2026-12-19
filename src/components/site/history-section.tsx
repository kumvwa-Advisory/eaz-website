import { ArrowWedgeButton } from "./button-wedge";
import { CARD, GREEN_BAR, SectionHeading } from "./section-heading";
import { TERMS, type Term } from "@/data/history";
import { getPublishedLeadershipTerms } from "@/lib/eaz-api";

function TermCard({ term }: { term: Term }) {
  const president = term.leaders.find((leader) => leader.role === "President");
  const vice = term.leaders.find((leader) => leader.role === "Vice President");

  return (
    <article className={`${CARD} flex h-full flex-col`}>
      <div className="flex flex-1 flex-col p-6 lg:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-[28px] font-bold leading-none text-[#111827] lg:text-[32px]">
            {term.label}
          </h3>
          <span
            className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
              term.status === "Current"
                ? "bg-brand text-white"
                : "bg-brand-tint text-brand"
            }`}
          >
            {term.status === "Current" ? "Current term" : term.status}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-[17px] font-bold leading-snug text-[#3f9d5a]">{term.theme}</p>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#e8ebe8] pt-4">
          {[president, vice].filter(Boolean).map((leader) => (
            <div key={leader!.role} className="min-w-0">
              <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#4b5563]">
                {leader!.role}
              </dt>
              <dd
                className={`mt-1 truncate text-[16px] leading-snug ${
                  leader!.name ? "font-bold text-ink" : "italic text-muted"
                }`}
              >
                {leader!.name ?? "To be confirmed"}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto pt-6">
          <ArrowWedgeButton href={`/about-us/history/${term.slug}`}>View term</ArrowWedgeButton>
        </div>
      </div>
      <div className={GREEN_BAR} />
    </article>
  );
}

export async function HistorySection() {
  // The Secretariat manages terms in the portal; the seed is the offline fallback.
  const live = await getPublishedLeadershipTerms();
  const terms = live ?? TERMS;

  return (
    <section id="history" className="waves-bg relative isolate scroll-mt-28 overflow-hidden py-16 lg:py-20">
      <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

      <div className="container-page relative">
        <SectionHeading
          title="History of EAZ"
          note="Each National Executive Committee serves a two-year term. Open a term to see its leadership organogram and the record of what it accomplished."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {terms.map((term) => (
            <TermCard key={term.slug} term={term} />
          ))}
        </div>
      </div>
    </section>
  );
}
