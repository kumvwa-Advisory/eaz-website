import Image from "next/image";
import Link from "next/link";
import { POSTS } from "@/data/content";
import { getPublishedPosts } from "@/lib/eaz-api";
import { HeroSlider } from "@/components/site/hero-slider";
import { HistorySection } from "@/components/site/history-section";
import { HeadingRule } from "@/components/site/section-heading";
import { ArrowWedgeButton } from "@/components/site/button-wedge";
import {
  InsightsCarousel,
  NewsletterSignup,
  TestimonialSection,
} from "@/components/site/home-client-sections";

/* ── Partners (EAZ equivalent of "Who We Work With") ── */
const PARTNERS = [
  { name: "Zambia Development Agency", abbr: "ZDA", color: "#111827", logo: "/partners/zda.png" },
  { name: "Solar Panda", abbr: "Solar Panda", color: "#111827", logo: "/partners/solorpanda.png" },
  { name: "Bank of Zambia", abbr: "BOZ", color: "#8a1538", logo: "/partners/boz.png" },
  { name: "Zambia Revenue Authority", abbr: "ZRA", color: "#b31b1b", logo: "/partners/zra.png" },
  { name: "Zanaco", abbr: "Zanaco", color: "#111827", logo: "/partners/zanaco.png" },
  { name: "Blueberry Travel", abbr: "Blueberry Travel", color: "#111827", logo: "/partners/blueberry.png" },
  { name: "Gabro International Limited", abbr: "Gabro", color: "#111827", logo: "/partners/gabro.png" },
  { name: "Greenfield Commodities Limited", abbr: "Greenfield", color: "#111827", logo: "/partners/greenfield.jpeg" },
  { name: "Kumvwa Advisory", abbr: "Kumvwa Advisory", color: "#111827", logo: "/partners/kumvwa.png" },
];

/* ── What We Do cards ── */
const WHAT_WE_DO = [
  {
    title: "Research & Publications",
    blurb: "Access evidence-based economic research and policy papers",
    image: "/images/imf-paper.jpg",
    href: "/articles",
  },
  {
    title: "National Economic Summit",
    blurb: "Annual summit uniting policymakers, private sector and academia",
    image: "/images/summit-2024.jpg",
    href: "/calendar",
  },
  {
    title: "Professional Membership",
    blurb: "Join a network of economists and allied professionals in Zambia",
    image: "/images/members-meeting.webp",
    href: "/membership",
  },
  {
    title: "Policy Dialogue",
    blurb: "Shaping Zambia's economic policy through expert engagement",
    image: "/images/boardroom.jpg",
    href: "/about-us",
  },
];

export default async function HomePage() {
  const [news, articles] = await Promise.all([
    getPublishedPosts("news", 8),
    getPublishedPosts("article", 8),
  ]);
  const insights =
    news === null || articles === null
      ? POSTS.filter((p) => p.type !== "notice").slice(0, 8)
      : [...news, ...articles].slice(0, 8);

  return (
    <>
      {/* ── Hero ── */}
      <HeroSlider />

      {/* ── Who We Are — arrow watermark + green-bordered checklist box ── */}
      <section className="relative isolate overflow-hidden bg-[#F6F8F6] py-20 lg:py-24">
        {/* Faint block-arrow watermark, matching the reference UI */}
        <div aria-hidden
          className="pointer-events-none absolute -top-10 left-[4%] hidden h-[460px] w-[92%] bg-[#f3f5f4] lg:block"
          style={{ clipPath: "polygon(0 30%, 58% 30%, 58% 6%, 100% 50%, 58% 94%, 58% 70%, 0 70%)", opacity: 0.55 }} />

        <div className="container-page relative">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-16">
            {/* Left: text */}
            <div>
              <h2 className="text-[38px] font-bold leading-[1.12] text-[#111827] lg:text-[46px]">
                Who We Are
              </h2>
              <HeadingRule />
              <p className="mt-6 max-w-[560px] text-[19px] leading-[1.85] text-[#4b4f58] lg:text-[20px]">
                With over{" "}
                <strong className="bg-brand px-2 py-0.5 font-bold text-white">
                  60 years of economic leadership
                </strong>
                , we transform individuals and organisations with economic solutions endorsed by
                industry experts, policymakers and global development partners to{" "}
                <strong className="font-bold text-[#111827]">
                  create a better Zambia through economics.
                </strong>
              </p>
              <div className="mt-8">
                <Link href="/about-us"
                  className="inline-flex items-center gap-2 text-[18px] font-bold text-brand transition-colors hover:text-brand-dark">
                  Learn More About Us <span aria-hidden>→</span>
                </Link>
              </div>
            </div>

            {/* Right: green-bordered checklist box */}
            <div className="rounded-[2px] border-2 border-brand-bright bg-white p-8 lg:p-10">
              <ul className="space-y-6">
                {[
                  { bold: "Established in the 1960s", rest: " as the Lusaka Economics Club" },
                  { bold: "Registered under the Societies Act", rest: ", Cap. 105, in 1985" },
                  { bold: "Partnerships with government, academia", rest: " and leading organisations" },
                  { bold: "Members across Zambia", rest: " in economics, finance and allied fields" },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-1.5 h-3.5 w-3.5 shrink-0 border-2 border-brand-bright" aria-hidden />
                    <p className="text-[18px] leading-[1.6] text-[#4b4f58] lg:text-[19px]">
                      <strong className="font-bold text-[#111827]">{item.bold}</strong>
                      {item.rest}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Our Partners — borderless moving logo carousel ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-20">
        {/* Faint, well-spaced repeated EAZ watermark */}
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative text-center">
          <h2 className="text-[34px] font-bold leading-tight text-[#111827] lg:text-[42px]">
            Our Partners
          </h2>
          <HeadingRule center />
        </div>

        <div className="marquee-wrap relative mt-12 lg:mt-16" aria-label="Our Partners">
          <div className="marquee-track items-center">
            {[...PARTNERS, ...PARTNERS].map((p, i) => (
              <div
                key={`${p.abbr}-${i}`}
                className="mx-8 flex h-[104px] w-[210px] shrink-0 items-center justify-center lg:mx-10"
                aria-hidden={i >= PARTNERS.length ? true : undefined}
              >
                {p.logo ? (
                  <Image
                    src={p.logo}
                    alt={p.name}
                    width={190}
                    height={76}
                    className="h-auto max-h-[88px] w-[170px] object-contain mix-blend-multiply"
                  />
                ) : (
                  <span
                    className="text-[30px] font-black tracking-tight lg:text-[34px]"
                    style={{ color: p.color ?? "#111827" }}
                  >
                    {p.abbr}
                  </span>
                )}
                <span className="sr-only">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── History of EAZ — term cards linking to organogram detail pages ── */}
      <HistorySection />

      {/* ── What We Do — big bg image behind the card strip ── */}
      <section className="relative bg-[#F6F8F6] pt-16 pb-12 lg:pt-24 lg:pb-16">
        {/* Desktop: image pinned to the right, spanning the text and card rows */}
        <div className="pointer-events-none absolute right-0 top-[110px] bottom-0 hidden w-[38vw] lg:block" aria-hidden>
          <Image src="/images/summit-2025-keynote.jpg" alt="" fill sizes="40vw" className="object-cover" />
        </div>

        <div className="container-page relative">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-[38px] font-bold leading-[1.12] text-[#111827] lg:text-[46px]">
                What We Do
              </h2>
              <HeadingRule />
              <p className="mt-6 text-[21px] font-normal leading-snug text-[#3f9d5a] lg:text-[23px]">
                The right knowledge makes all the difference.
              </p>
              <p className="mt-4 max-w-[580px] text-[17px] leading-[1.8] text-[#4b5563] lg:text-[18px]">
                As the leading professional association for economists in Zambia, EAZ empowers
                individuals and organisations with our{" "}
                <strong className="font-bold text-ink">research and publications</strong>,
                world-class{" "}
                <strong className="font-bold text-ink">national economic summits</strong>, and
                innovative{" "}
                <strong className="font-bold text-ink">policy dialogue solutions</strong> to drive
                efficiency, resilience and sustainable growth.
              </p>
            </div>
            {/* Mobile/tablet: show the image in flow (desktop has it as the bg band) */}
            <div className="relative aspect-[16/9] self-start lg:hidden">
              <Image src="/images/summit-2025-keynote.jpg" alt="EAZ National Economic Summit" fill
                sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
          </div>          {/* 4-image cards strip, floating over the right bg image */}
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {WHAT_WE_DO.map((card, i) => (
              <Link key={card.title} href={card.href}
                className={`group flex flex-col bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ${
                  i === 1 ? "ring-2 ring-brand" : "ring-1 ring-black/5"
                }`}>
                {/* Photo with title overlaid at the top */}
                <div className="relative h-[230px] lg:h-[255px]">
                  <Image src={card.image} alt={card.title} fill sizes="25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25" />
                  <h3 className="absolute left-5 right-5 top-5 text-[21px] font-bold leading-snug text-white lg:text-[23px]">
                    {card.title}
                  </h3>
                </div>
                {/* White body with description */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <p className={`text-[17px] leading-[1.6] ${i === 1 ? "text-brand" : "text-[#4b5563]"}`}>
                    {card.blurb}
                  </p>
                </div>
                {/* Green base bar */}
                <div className="h-[6px] w-full bg-gradient-to-r from-brand to-brand-bright" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Membership band — wave texture + wedge buttons ── */}
      <section className="waves-bg relative isolate overflow-hidden py-16 lg:py-24">
        {/* Faint, well-spaced repeated EAZ watermark */}
        <div aria-hidden className="eaz-mark pointer-events-none absolute inset-0 z-0" />

        <div className="container-page relative grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <h2 className="text-[32px] font-bold leading-[1.2] text-ink lg:text-[40px]">
              Elevate Your Career with EAZ Membership
            </h2>
            <HeadingRule />
            <p className="mt-6 max-w-[600px] text-[18px] leading-[1.8] text-[#4b5563] lg:text-[19px]">
              Join the network of over{" "}
              <strong className="font-bold text-ink">50,000+ professional members</strong> who
              connect and support each other with career advancement advice and industry expertise
              across Zambia and beyond.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <ArrowWedgeButton href="/membership">Explore Individual Membership</ArrowWedgeButton>
              <ArrowWedgeButton href="/membership">Explore Corporate Membership</ArrowWedgeButton>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.25)]">
            <Image src="/images/membership-benefits.webp" alt="EAZ members networking" fill
              sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* ── Testimonial ── */}
      <TestimonialSection />

      {/* ── Latest Insights ── */}
      {insights.length > 0 && (
        <section className="border-t-2 border-brand bg-[#F6F8F6] py-14 lg:py-18">
          <div className="container-page">
            <InsightsCarousel posts={insights} />
          </div>
        </section>
      )}

      {/* ── Newsletter — dark bg-image section ── */}
      <section
        className="relative isolate overflow-hidden py-20 lg:py-24"
        style={{ backgroundImage: "url('/images/boardroom.jpg')", backgroundSize: "cover", backgroundPosition: "center" }}
      >
        <div className="absolute inset-0 bg-black/65" />
        <div className="container-page relative z-10">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left */}
            <div>
              <h2 className="text-[36px] font-bold leading-[1.15] text-white lg:text-[44px]">
                Subscribe for the Latest in Economics
              </h2>
              <HeadingRule light />
              <p className="mt-6 text-[18px] leading-[1.8] text-white/80 lg:text-[19px]">
                Stay competitive and up to date with the latest economic news in policy, research
                and development. The EAZ Signals newsletter provides you with a weekly,
                consolidated, easy-to-read update on topics and trends that will help you stay
                ahead of the curve.
              </p>
            </div>
            {/* Right: form */}
            <div>
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
