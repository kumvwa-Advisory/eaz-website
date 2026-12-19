import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, HeadingRule } from "@/components/site/section-heading";
import { ORG } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How the Economics Association of Zambia handles information submitted through its website.",
};

const SECTIONS = [
  {
    heading: "Who we are",
    body: ["Our website address is https://eaz.org.zm."],
  },
  {
    heading: "Registration",
    body: [
      "When you register to be a member of EAZ on this website, all information received is treated in the strictest confidence and is not shared with unauthorised third parties.",
    ],
  },
  {
    heading: "Cookies",
    body: [
      "This website uses cookies to store some forms of data to reduce filling them in again if you opt in.",
    ],
  },
  {
    heading: "Embedded content from other websites",
    body: [
      "Articles on this site may include embedded content such as videos, images or articles. Embedded content from other websites behaves in the same way as if the visitor had visited the other website.",
      "These websites may collect data about you, use cookies, embed additional third-party tracking and monitor your interaction with that embedded content, including tracking your interaction if you have an account and are logged in to that website.",
    ],
  },
  {
    heading: "How long we retain your data",
    body: [
      "If you leave a comment, the comment and its metadata are retained indefinitely, so that follow-up comments can be recognised and approved automatically instead of being held in a moderation queue.",
      "For users who register on the website, the personal information provided is stored in the user profile. Users can see, edit or delete their personal information at any time, except that they cannot change their username. Website administrators can also see and edit that information.",
    ],
  },
  {
    heading: "Where we send your data",
    body: ["Visitor comments may be checked through an automated spam detection service."],
  },
];

const slugOf = (heading: string): string =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        lead="This policy explains how the Economics Association of Zambia handles the personal information you share through this website."
      />

      <section className="border-t border-[#e8ebe8] bg-[#F6F8F6] py-12 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14">
          {/* ── On this page ── */}
          <aside className="hidden lg:block">
            <nav aria-label="Privacy policy sections" className="sticky top-[165px]">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">
                On this page
              </p>
              <HeadingRule className="mt-3" />
              <ul className="mt-4 space-y-1">
                {SECTIONS.map((section, index) => (
                  <li key={section.heading}>
                    <Link
                      href={`#${slugOf(section.heading)}`}
                      className="flex items-start gap-2.5 border-l-2 border-transparent py-1.5 pl-3 text-[14px] leading-snug text-ink-soft transition-colors hover:border-brand hover:text-brand-dark"
                    >
                      <span className="mt-0.5 text-[11px] font-bold tabular-nums text-brand">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.heading}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className={`${CARD} mt-7 p-5`}>
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                  Questions
                </p>
                <p className="mt-2 text-[14px] leading-relaxed text-[#4b5563]">
                  Contact the Secretariat about this policy.
                </p>
                <a
                  href={`mailto:${ORG.email}`}
                  className="mt-2 inline-block break-all text-[14px] font-bold text-[#111827] hover:text-brand"
                >
                  {ORG.email}
                </a>
              </div>
            </nav>
          </aside>

          {/* ── Policy sections ── */}
          <div className="space-y-5">
            {SECTIONS.map((section, index) => (
              <article
                key={section.heading}
                id={slugOf(section.heading)}
                className={`${CARD} scroll-mt-44 p-6 sm:p-8`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center bg-brand text-[12px] font-black text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-[21px] font-bold leading-snug text-[#111827] sm:text-[24px]">
                    {section.heading}
                  </h2>
                </div>
                <HeadingRule className="mt-4" />
                <div className="mt-4 space-y-3">
                  {section.body.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)} className="text-[16px] leading-[1.8] text-[#4b4f58]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}

            {/* ── Contact card ── */}
            <div className="rounded-[2px] bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5 sm:p-8">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand">
                Contact
              </p>
              <h2 className="mt-1.5 text-[21px] font-bold leading-snug text-[#111827]">
                Enquiries about this policy
              </h2>
              <p className="mt-3 max-w-xl text-[16px] leading-[1.75] text-[#4b4f58]">
                Enquiries about this policy may be directed to{" "}
                <a
                  href={`mailto:${ORG.email}`}
                  className="font-bold text-brand hover:text-brand-dark"
                >
                  {ORG.email}
                </a>
                .
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-[#4b4f58]">
                <a href={`tel:${ORG.phoneHref}`} className="font-bold text-[#111827] hover:text-brand">
                  {ORG.phone}
                </a>
                <Link href="/contact-us" className="font-bold text-brand hover:text-brand-dark">
                  Contact us <span aria-hidden>&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
