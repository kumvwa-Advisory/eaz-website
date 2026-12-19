import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, GREEN_BAR, SectionHeading } from "@/components/site/section-heading";

export const metadata: Metadata = {
  title: "Store",
  description:
    "EAZ regalia and clothing — the Association's online store is coming soon.",
};

const PLANNED = [
  "EAZ branded shirts, polos and caps",
  "Lapel pins, ties and scarves for the gala",
  "Conference folders and notebooks",
  "Digital publications and past summit papers",
];

export default function StorePage() {
  return (
    <>
      <PageHeader
        title="Store"
        parents={[{ label: "Resources", href: "/resources" }]}
        lead="EAZ regalia, clothing and publications will be available to buy online. The store is being prepared."
      />

      <section className="bg-[#F6F8F6] py-14 lg:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Coming soon"
              title="Wear the Association"
              note="A digital shop for members and chapters: regalia for the AGM and gala, everyday EAZ clothing, and the Association's publications in print."
            />

            <ul className="mt-8 space-y-3">
              {PLANNED.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[16.5px] text-[#4b5563]">
                  <span className="mt-2 h-2.5 w-2.5 shrink-0 bg-brand" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/contact-us"
                className="block bg-brand px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-brand-dark"
              >
                Ask about regalia
              </Link>
              <Link
                href="/resources"
                className="block border border-[#111827] px-6 py-3 text-[15px] font-bold text-[#111827] transition-colors hover:bg-[#111827] hover:text-white"
              >
                Browse resources
              </Link>
            </div>
          </div>

          <div className={`${CARD} overflow-hidden`}>
            <div className="relative aspect-[4/3]">
              <Image
                src="/images/members-forum.jpg"
                alt="EAZ members at an Association event"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-brand">
                In the meantime
              </p>
              <p className="mt-2 text-[16.5px] leading-relaxed text-[#4b5563]">
                Regalia can be ordered through the Secretariat. The online store will open alongside
                the membership year, with delivery to Lusaka and collection at events.
              </p>
            </div>
            <div className={GREEN_BAR} />
          </div>
        </div>
      </section>
    </>
  );
}
