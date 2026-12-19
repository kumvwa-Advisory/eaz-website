import { ArrowWedgeButton } from "@/components/site/button-wedge";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeading } from "@/components/site/section-heading";
import { BENEFITS, CLASS_ACCESS, MEMBERSHIP_CLASSES, UPGRADE_PATH } from "@/data/site";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Classes of membership, benefits and the membership application of the Economics Association of Zambia.",
};

const STEPS = [
  {
    n: "01",
    title: "Create an account",
    detail: "Register with your name, email address and a short professional biography.",
  },
  {
    n: "02",
    title: "Complete the application",
    detail:
      "Choose the class of membership that suits your qualifications, give your details and attach your documents.",
  },
  {
    n: "03",
    title: "Review and approval",
    detail:
      "A membership officer reviews your application and a second officer approves it. You are notified by email.",
  },
  {
    n: "04",
    title: "Pay your subscription",
    detail:
      "On approval you pay the dues for your class of membership. Your membership starts on payment.",
  },
];

export default function MembershipPage() {
  return (
    <>
      <PageHeader
        title="Membership"
        lead="The following are the classes of membership of the Association. You can apply for membership after creating an account."
      />

      {/* ── Classes of membership ── */}
      <section className="bg-[#F6F8F6] py-16 lg:py-20">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading title="Classes of Membership" />
            <div className="mb-2">
              <ArrowWedgeButton href="/members/register">
                Register now
              </ArrowWedgeButton>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MEMBERSHIP_CLASSES.map((item) => (
              <div key={item.name}
                className="flex flex-col bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-[20px] font-bold leading-snug text-ink">{item.name}</h3>
                  <p className="mt-3 text-[16px] leading-[1.65] text-[#4b5563]">{item.eligibility}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── What each class can apply for ── */}
      <section className="border-t border-[#e8ebe8] bg-[#F6F8F6] py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading
            title="What your class can apply for"
            note="Opportunities posted by the Secretariat are categorised, and each one reaches only the classes eligible for it. That is why the class you join in matters."
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CLASS_ACCESS.map((item) => (
              <div key={item.name} className="flex flex-col bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-[20px] font-bold leading-snug text-ink">{item.name}</h3>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#6c757d]">{item.who}</p>
                  <p className="mt-4 text-[13px] font-bold uppercase tracking-[0.1em] text-brand">
                    Opportunities
                  </p>
                  <p className="mt-1.5 text-[17px] leading-[1.6] text-[#4b4f58]">{item.access}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 max-w-3xl text-[16px] leading-[1.75] text-[#4b5563]">
            Some roles state that a verified professional certificate is required. Where it is not
            stated, the opportunity stays open to every eligible member. Certificates are uploaded and
            verified in the member portal.
          </p>
        </div>
      </section>

      {/* ── Upgrade path — wavy watermark background ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-20">
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative">
          <SectionHeading
            title="Your path through the classes"
            note="The portal tells you at renewal whether you qualify for the next class and what it unlocks. An upgrade is recommended, never forced."
          />

          <ol className="mt-10 space-y-4">
            {UPGRADE_PATH.map((step, index) => (
              <li key={step.to} className="flex gap-5 bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <span className="grid h-10 w-10 shrink-0 place-items-center bg-brand text-[15px] font-black text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-[17px] font-bold text-ink">
                    {step.from} <span className="text-brand">&rarr;</span> {step.to}
                  </p>
                  <p className="mt-1.5 text-[16px] leading-relaxed text-[#4b5563]">{step.rule}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-[2px] bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
            <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#111827]">Already a member?</p>
            <p className="mt-2 text-[17px] leading-[1.7] text-[#4b4f58]">
              Sign in to see whether you are eligible to move up, and what your next class would give
              you access to.
            </p>
            <div className="mt-5">
              <ArrowWedgeButton href="/members/login">Check my eligibility</ArrowWedgeButton>
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits — wavy watermark background ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-20">
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative">
          <SectionHeading title="Benefits of Membership" />

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex gap-4 bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <span className="mt-1.5 h-3.5 w-3.5 shrink-0 border-2 border-brand-bright" aria-hidden />
                <p className="text-[17px] leading-[1.6] text-[#4b4f58]">{benefit}</p>
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <ArrowWedgeButton href="/members/register">Join EAZ Today</ArrowWedgeButton>
          </div>
        </div>
      </section>

      {/* ── How to apply ── */}
      <section className="bg-[#F6F8F6] py-16 lg:py-20">
        <div className="container-page">
          <SectionHeading title="How to Apply" />

          <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_420px] lg:gap-16">
            {/* Steps */}
            <div className="space-y-8">
              {STEPS.map((step) => (
                <div key={step.n} className="flex gap-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center bg-brand text-[16px] font-black text-white">
                    {step.n}
                  </span>
                  <div className="pt-1">
                    <p className="text-[18px] font-bold text-ink">{step.title}</p>
                    <p className="mt-1.5 text-[16px] leading-relaxed text-[#4b5563]">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA card */}
            <div className="self-start rounded-[2px] bg-white p-8 shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
              <p className="text-[17px] font-bold uppercase tracking-[0.08em] text-[#111827]">New applicants</p>
              <p className="mt-3 text-[16px] leading-[1.7] text-[#4b4f58]">
                Create your account first, then complete the membership application.
              </p>
              <div className="mt-6 space-y-4">
                <ArrowWedgeButton href="/members/register" className="w-full sm:w-full [&>span:first-child]:flex-1">
                  Create an account
                </ArrowWedgeButton>
                <Link href="/members/login"
                  className="block border border-[#111827] px-6 py-3.5 text-center text-[16px] font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white">
                  Member login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
