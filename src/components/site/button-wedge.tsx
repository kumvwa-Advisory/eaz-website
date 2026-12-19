import Link from "next/link";

/**
 * Primary call-to-action button: solid brand green with a subtle white divider
 * and an arrow on the right. The arrow shifts slightly on hover.
 */
export function ArrowWedgeButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex w-fit items-stretch bg-brand text-white shadow-[0_2px_10px_rgba(0,0,0,0.14)] transition-all duration-200 hover:bg-brand-dark hover:shadow-[0_4px_16px_rgba(0,0,0,0.18)] ${className}`}
    >
      <span className="flex items-center px-6 py-3 text-[15px] font-semibold tracking-[0.01em]">
        {children}
      </span>
      <span
        aria-hidden
        className="flex w-11 items-center justify-center border-l border-white/25"
      >
        <svg
          viewBox="0 0 12 14"
          className="h-3.5 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
          fill="currentColor"
        >
          <path d="M2 1l9 6-9 6z" />
        </svg>
      </span>
    </Link>
  );
}
