import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, GREEN_BAR, SectionHeading } from "@/components/site/section-heading";
import { getPublishedPosts } from "@/lib/eaz-api";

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

export default async function StorePage() {
  const live = (await getPublishedPosts("store")) ?? [];

  return (
    <>
      <PageHeader
        title="Store"
        parents={[{ label: "Resources", href: "/resources" }]}
        lead="EAZ regalia, clothing and publications will be available to buy online. The store is being prepared."
      />

      {live.length > 0 ? (
        <section className="bg-white py-14 lg:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="Available now"
              title="In the store"
              note="Published from the Secretariat's website desk."
            />
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {live.map((post) => (
                <li key={post.slug} className={`${CARD} flex flex-col overflow-hidden`}>
                  <Link href={`/store/${post.slug}`} className="group flex flex-1 flex-col">
                    {post.image ? (
                      <Image
                        src={post.image}
                        alt={post.imageAlt ?? ""}
                        width={640}
                        height={360}
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                    <div className="flex flex-1 flex-col p-6">
                      <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-brand">
                        Store
                      </span>
                      <h3 className="mt-2 text-[19px] font-bold leading-snug text-ink transition-colors group-hover:text-brand">
                        {post.title}
                      </h3>
                      <p className="mt-2 flex-1 text-[15.5px] leading-[1.65] text-[#4b5563]">
                        {post.excerpt}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-bold text-brand">
                        View details <span aria-hidden>→</span>
                      </span>
                    </div>
                  </Link>
                  <div className={GREEN_BAR} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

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
