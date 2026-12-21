import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { CARD, GREEN_BAR, SectionHeading } from "@/components/site/section-heading";

export const metadata: Metadata = {
  title: "Calendar of Events",
  description:
    "EAZ events for this month and next: summits, policy dialogues, workshops, the AGM and the gala.",
};

const API_URL = (
  process.env.NEXT_PUBLIC_EAZ_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api"
).replace(/\/+$/, "");

type Event = {
  id: string;
  title: string;
  kind: string;
  summary: string | null;
  startsAt: string;
  venue: string;
  city: string | null;
  feeZMW: number;
  cpdPoints: number;
  registeredCount: number;
};

/**
 * The calendar is fed by the events table, not by a page somebody edits, so an event
 * published in the portal appears here for the month it falls in and the one after.
 */
async function calendar(): Promise<Event[]> {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 2, 1));

  try {
    const response = await fetch(
      `${API_URL}/events/calendar?from=${from.toISOString()}&to=${to.toISOString()}`,
      { next: { revalidate: 300 } },
    );
    if (!response.ok) return [];
    return (await response.json()) as Event[];
  } catch {
    return [];
  }
}

const monthName = (iso: string): string =>
  new Date(iso).toLocaleString("en-ZM", { month: "long", year: "numeric", timeZone: "UTC" });

const dayNumber = (iso: string): string => new Date(iso).toISOString().slice(8, 10);

const money = (amount: number): string =>
  amount > 0
    ? `ZMW ${amount.toLocaleString("en-ZM", { minimumFractionDigits: 0 })}`
    : "Free for members";

const humanise = (value: string): string =>
  value.replace(/_/g, " ").replace(/^[a-z]/, (letter) => letter.toUpperCase());

export default async function CalendarPage() {
  const events = await calendar();
  const groups = new Map<string, Event[]>();

  for (const event of events) {
    const key = monthName(event.startsAt);
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }

  return (
    <>
      <PageHeader
        title="Calendar of Events"
        parents={[{ label: "News & Events", href: "/news" }]}
        lead="Everything the Association has scheduled for this month and next — summits, dialogues, workshops, the Annual General Meeting and the gala."
      />

      <section className="bg-[#F6F8F6] py-14 lg:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="What is coming up"
            title="The next two months"
            note="Events are published by the Secretariat and appear here automatically. Members register from the portal and earn CPD points for attending."
          />

          {events.length === 0 ? (
            <div className={`${CARD} mt-10 p-8`}>
              <h2 className="text-[22px] font-bold text-ink">No events are scheduled just yet</h2>
              <p className="mt-2 max-w-2xl text-[16.5px] leading-relaxed text-[#4b5563]">
                The calendar fills as the Secretariat publishes events. Notices and circulars are
                posted on the <Link href="/notices" className="font-bold text-brand hover:underline">Notices</Link> page in the meantime.
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-12">
              {[...groups.entries()].map(([month, monthEvents]) => (
                <div key={month}>
                  <h3 className="border-b-2 border-brand pb-2 text-[22px] font-bold text-[#111827]">
                    {month}
                  </h3>

                  <ul className="mt-6 space-y-4">
                    {monthEvents.map((event) => (
                      <li key={event.id} className={CARD}>
                        <div className="flex flex-col gap-4 p-6 sm:flex-row">
                          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-[#e8ebe8] bg-[#fbfdfb]">
                            <span className="text-[24px] font-bold leading-none text-[#111827]">
                              {dayNumber(event.startsAt)}
                            </span>
                            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#6c757d]">
                              {new Date(event.startsAt).toLocaleString("en-ZM", {
                                month: "short",
                                timeZone: "UTC",
                              })}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand">
                              {humanise(event.kind)}
                            </p>
                            <h4 className="mt-1 text-[20px] font-bold leading-snug text-ink">{event.title}</h4>
                            <p className="mt-1 text-[15px] text-[#4b5563]">
                              {event.venue}
                              {event.city ? `, ${event.city}` : ""}
                            </p>
                            {event.summary ? (
                              <p className="mt-2 text-[15.5px] leading-relaxed text-[#4b5563]">{event.summary}</p>
                            ) : null}

                            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] font-semibold text-[#111827]">
                              <span>{money(event.feeZMW)}</span>
                              {event.cpdPoints > 0 ? <span>{event.cpdPoints} CPD points</span> : null}
                              <span className="font-normal text-[#8a8f98]">
                                {event.registeredCount} registered
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className={GREEN_BAR} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-[#e8ebe8] pt-8">
            <Link
              href="/members/login"
              className="block bg-brand px-6 py-3 text-[15px] font-bold text-white transition-colors hover:bg-brand-dark"
            >
              Register for an event
            </Link>
            <p className="text-[15px] text-[#4b5563]">
              Registration is in the member portal. Not a member yet?{" "}
              <Link href="/membership" className="font-bold text-brand hover:underline">
                See the classes of membership
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
