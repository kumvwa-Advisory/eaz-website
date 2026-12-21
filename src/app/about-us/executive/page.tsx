import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, GREEN_BAR, SectionHeading } from "@/components/site/section-heading";
import { ORG } from "@/data/site";

export const metadata: Metadata = {
  title: "Executive Committee",
  description:
    "The National Executive Committee currently in office at the Economics Association of Zambia.",
};

const API_URL = (
  process.env.NEXT_PUBLIC_EAZ_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api"
).replace(/\/+$/, "");

type Position = {
  id: string;
  role: string;
  fullName: string | null;
  photoUrl: string | null;
  institution: string | null;
  level: number;
};

type Term = {
  id: string;
  label: string;
  status: string;
  theme: string;
  summary: string;
  positions: Position[];
};

/**
 * The committee is maintained in the portal (Website content → Executive
 * Committee), so this page reads it at request time. If the API is unreachable the
 * page says so plainly instead of showing a stale committee.
 */
async function currentCommittee(): Promise<Term | null> {
  try {
    const response = await fetch(`${API_URL}/leadership/current`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;
    return (await response.json()) as Term | null;
  } catch {
    return null;
  }
}

const initials = (name: string | null): string =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "EAZ";

export default async function ExecutivePage() {
  const term = await currentCommittee();
  const members = [...(term?.positions ?? [])].sort(
    (a, b) => a.level - b.level || a.role.localeCompare(b.role),
  );

  return (
    <>
      <PageHeader
        title="Executive Committee"
        parents={[{ label: "About Us", href: "/about-us" }]}
        lead={
          term
            ? `The National Executive Committee in office for ${term.label}.`
            : "The National Executive Committee of the Economics Association of Zambia."
        }
      />

      <section className="bg-[#F6F8F6] py-14 lg:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Governance"
            title="The committee in office"
            note={
              term?.theme
                ? term.theme
                : "The Secretariat publishes the current committee from the member portal, so this page always reflects who is in office."
            }
          />

          {members.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member, index) => (
                <article
                  key={member.id}
                  className={`${CARD} overflow-hidden ${index === 0 ? "sm:col-span-2 lg:col-span-1" : ""}`}
                >
                  <div className="flex items-center gap-4 p-6">
                    {member.photoUrl ? (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-brand/20">
                        <Image
                          src={`${API_URL}${member.photoUrl}`}
                          alt={member.fullName ?? member.role}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    ) : (
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-tint text-[18px] font-bold text-brand-dark">
                        {initials(member.fullName)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                        {member.role}
                      </p>
                      <h2 className="mt-1 text-[20px] font-bold leading-snug text-ink">
                        {member.fullName ?? "To be confirmed"}
                      </h2>
                      {member.institution ? (
                        <p className="mt-1 text-[14px] leading-snug text-[#4b5563]">
                          {member.institution}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className={GREEN_BAR} />
                </article>
              ))}
            </div>
          ) : (
            <div className={`${CARD} mt-8 p-8`}>
              <h2 className="text-[22px] font-bold text-ink">The committee is being updated</h2>
              <p className="mt-2 max-w-2xl text-[16.5px] leading-relaxed text-[#4b5563]">
                The Secretariat publishes the Executive Committee from the member portal. The list
                could not be loaded just now — please try again shortly, or contact the Secretariat
                for the current office holders.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/contact-us"
                  className="block bg-brand px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-brand-dark"
                >
                  Contact the Secretariat
                </Link>
                <a
                  href={`mailto:${ORG.email}`}
                  className="block border border-[#111827] px-6 py-3 text-[15px] font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white"
                >
                  {ORG.email}
                </a>
              </div>
            </div>
          )}

          {term?.summary ? (
            <p className="mt-10 max-w-3xl text-[17px] leading-[1.8] text-[#4b5563]">{term.summary}</p>
          ) : null}
        </div>
      </section>

      <section className="border-t-2 border-brand bg-[#F6F8F6] py-12 lg:py-16">
        <div className="container-page flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[26px] font-bold text-[#111827]">Past committees</h2>
            <p className="mt-2 text-[16.5px] text-[#4b5563]">
              Every past term, and what each committee contributed to the Association.
            </p>
          </div>
          <Link
            href="/about-us/history"
            className="block bg-brand px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Read the history
          </Link>
        </div>
      </section>
    </>
  );
}
