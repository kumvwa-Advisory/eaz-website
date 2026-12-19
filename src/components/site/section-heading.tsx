import type { ReactNode } from "react";

/** Shared card treatment: white tile, soft shadow, hairline ring and a green gradient base bar. */
export const CARD =
  "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/5";

/** Green gradient base bar used at the bottom (or top) of styled cards. */
export const GREEN_BAR = "hidden";

/**
 * Heading rule: a thin full-width hairline with a short green accent on the left.
 * Use it under every section heading so all sections read the same way.
 */
export function HeadingRule({
  center = false,
  light = false,
  accent = "brand",
  className = "mt-6",
}: {
  center?: boolean;
  light?: boolean;
  accent?: "brand" | "white";
  className?: string;
}) {
  return (
    <div className={`relative h-px w-full ${light ? "bg-white/25" : "bg-[#e4e9e4]"} ${className}`}>
      <span
        aria-hidden
        className={`absolute -top-[1px] h-[3px] w-16 ${
          accent === "white" ? "bg-white" : "bg-gradient-to-r from-brand to-brand-bright"
        } ${center ? "left-1/2 -translate-x-1/2" : "left-0"}`}
      />
    </div>
  );
}

export function SectionHeading({
  title,
  id,
  eyebrow,
  note,
  center,
}: {
  title: string;
  id?: string;
  eyebrow?: string;
  note?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      {eyebrow ? (
        <p className="mb-2 text-[14px] font-bold uppercase tracking-[0.12em] text-brand">{eyebrow}</p>
      ) : null}
      <h2
        id={id}
        className={`text-[34px] font-bold leading-tight text-[#111827] lg:text-[42px] ${id ? "scroll-mt-28" : ""}`}
      >
        {title}
      </h2>
      {note ? (
        <div className="mt-3 text-[17px] leading-relaxed text-[#4b5563] lg:text-[18px]">{note}</div>
      ) : null}
      <HeadingRule center={center} />
    </div>
  );
}

/** Small card heading: green eyebrow + bold card title with hairline divider. */
export function CardHeading({ eyebrow, title }: { eyebrow?: string; title?: string }) {
  return (
    <div className="border-b border-[#e8ebe8] pb-4">
      {eyebrow ? (
        <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-brand">{eyebrow}</p>
      ) : null}
      {title ? <h2 className="mt-1.5 text-[21px] font-bold leading-snug text-ink">{title}</h2> : null}
    </div>
  );
}
