"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Post } from "@/data/content";

/* ── Testimonials ── */
const TESTIMONIALS = [
  {
    quote:
      "Being part of EAZ has opened doors to networks and opportunities I never imagined. The Association truly champions economic professionalism in Zambia.",
    name: "Dr. Oswald Mungule",
    title: "President, Economics Association of Zambia",
  },
  {
    quote:
      "EAZ's brown bag discussions and national summits have been invaluable for staying current with economic policy developments in Zambia.",
    name: "Mbanji Milambo",
    title: "Vice President, Economics Association of Zambia",
  },
  {
    quote:
      "The Association provides a credible platform for economists to contribute meaningfully to national development through research and policy advocacy.",
    name: "Dr. Chabuka Kawesha",
    title: "Board Chairperson, Economics Association of Zambia",
  },
];

export function TestimonialSection() {
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const t = TESTIMONIALS[testimonialIdx];

  return (
    <section className="bg-gradient-to-br from-brand to-[#2db800] py-16 lg:py-20">
      <div className="container-page max-w-[980px]">
        <div className="flex gap-6">
          <div className="shrink-0">
            <svg viewBox="0 0 32 24" className="h-8 w-10 text-white/60" fill="currentColor" aria-hidden>
              <path d="M0 24V14.4C0 6.4 5.333 1.6 16 0l2.133 3.2C12.267 4.533 9.067 7.2 8.533 11.2H14V24H0zm18 0V14.4C18 6.4 23.333 1.6 34 0l2.133 3.2C30.267 4.533 27.067 7.2 26.533 11.2H32V24H18z" />
            </svg>
          </div>
          <div className="border-l-2 border-white/30 pl-6">
            <p className="text-[21px] font-bold leading-relaxed text-white lg:text-[25px]">
              &ldquo;{t.quote}&rdquo;
            </p>
            <div className="mt-6 flex items-center gap-4">
              <div className="h-12 w-12 overflow-hidden rounded-full bg-white/20" />
              <div>
                <p className="font-bold text-white">{t.name}</p>
                <p className="text-[14px] text-white/70">{t.title}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dots */}
        <div className="mt-8 flex items-center justify-center gap-3">
          {TESTIMONIALS.map((_, i) => (
            <button key={i} type="button" onClick={() => setTestimonialIdx(i)}
              className={`h-4 w-4 border border-white/60 transition-colors ${i === testimonialIdx ? "bg-white" : "bg-transparent hover:bg-white/30"}`}
              aria-label={`Testimonial ${i + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function InsightsCarousel({ posts }: { posts: Post[] }) {
  const [offset, setOffset] = useState(0);
  const [visibleCount, setVisibleCount] = useState(4);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setVisibleCount(w < 640 ? 1 : w < 1024 ? 2 : 4);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const max = Math.max(0, posts.length - visibleCount);
  const safeOffset = Math.min(offset, max);

  return (
    <div>
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[28px] font-bold leading-[1.15] text-ink sm:text-[34px] lg:text-[38px]">
            Latest Insights
          </h2>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[#4b5563]">
            Stay informed with the latest reports, expert articles, events and economic news.
          </p>
        </div>
        <div className="flex shrink-0 gap-2 pt-1">
          <button type="button" onClick={() => setOffset((o) => Math.max(0, o - 1))} disabled={safeOffset === 0}
            className="grid h-10 w-10 place-items-center rounded-full border border-brand text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-30">
            &#8249;
          </button>
          <button type="button" onClick={() => setOffset((o) => Math.min(max, o + 1))} disabled={safeOffset >= max}
            className="grid h-10 w-10 place-items-center rounded-full border border-brand text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-30">
            &#8250;
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {posts.slice(safeOffset, safeOffset + visibleCount).map((post) => (
          <Link key={post.slug}
            href={post.type === "article" ? `/articles/${post.slug}` : post.type === "news" ? `/news/${post.slug}` : `/notices/${post.slug}`}
            className="group flex flex-col">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#e8e8e8]">
              {post.image ? (
                <Image src={post.image} alt={post.imageAlt ?? ""} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="h-full w-full bg-brand-soft" />
              )}
            </div>
            <p className="mt-3 text-[16px] font-bold leading-snug text-brand transition-colors group-hover:text-brand-dark">
              {post.title}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function NewsletterSignup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  if (done) {
    return (
      <div className="rounded border border-white/30 bg-white/10 px-6 py-5 text-[17px] text-white">
        Thank you! Check your inbox to confirm your subscription.
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!firstName.trim() || !lastName.trim()) { setError("Please enter your full name."); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
        if (!agreed) { setError("Please agree to the privacy policy."); return; }
        setError("");
        setDone(true);
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-[15px] font-bold text-white">First Name: *</label>
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)}
            className="w-full border border-white/50 bg-transparent px-3 py-2.5 text-[17px] text-white placeholder:text-white/40 focus:border-white focus:outline-none" />
        </div>
        <div>
          <label className="mb-1 block text-[15px] font-bold text-white">Last Name: *</label>
          <input value={lastName} onChange={(e) => setLastName(e.target.value)}
            className="w-full border border-white/50 bg-transparent px-3 py-2.5 text-[17px] text-white placeholder:text-white/40 focus:border-white focus:outline-none" />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-[15px] font-bold text-white">Email Address: *</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-white/50 bg-transparent px-3 py-2.5 text-[17px] text-white placeholder:text-white/40 focus:border-white focus:outline-none" />
      </div>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-brand" />
        <span className="text-[16px] text-white">
          I have read and agree to the{" "}
          <a href="/privacy" className="font-bold text-brand-bright underline">EAZ privacy policy</a>. *
        </span>
      </label>
      {error && <p className="text-[15px] text-red-300">{error}</p>}
      <button type="submit"
        className="bg-brand px-8 py-3 text-[17px] font-bold text-white transition-colors hover:bg-brand-dark">
        Submit
      </button>
    </form>
  );
}
