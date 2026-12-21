"use client";

import { useEffect, useState } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_EAZ_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000/api"
).replace(/\/+$/, "");

type Option = { id: string; label: string; votes?: number };

type Poll = {
  slug: string;
  question: string;
  description: string | null;
  status: "draft" | "open" | "closed";
  collectEmail: boolean;
  identityMode: "device" | "email" | "member";
  allowRevote: boolean;
  closesAt: string | null;
  totalVotes: number;
  resultsVisible: boolean;
  options: Option[];
};

export function PollBallot({ slug }: { slug: string }) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [closed, setClosed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;

    void (async () => {
      try {
        const response = await fetch(`${API_URL}/polls/${encodeURIComponent(slug)}`, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "This poll does not exist, or the link is incomplete."
              : "The poll could not be loaded.",
          );
        }
        const payload = (await response.json()) as Poll & { hasVoted: boolean; closed: boolean };
        if (!alive) return;
        setPoll(payload);
        setHasVoted(payload.hasVoted);
        setClosed(payload.closed);
      } catch (cause) {
        if (alive) {
          setError(cause instanceof Error ? cause.message : "The poll could not be loaded.");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [slug]);

  const vote = async () => {
    if (!selected) {
      setError("Choose one answer before voting.");
      return;
    }
    if (poll?.identityMode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter the email address you are voting with — this poll uses it to stop double voting.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/polls/${encodeURIComponent(slug)}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          optionId: selected,
          email: email.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { message?: string; poll?: Poll }
        | null;

      if (!response.ok) {
        throw new Error(payload?.message ?? "Your vote could not be recorded.");
      }

      setNotice(payload?.message ?? "Thank you — your vote has been counted.");
      setHasVoted(true);
      if (payload?.poll) setPoll(payload.poll);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your vote could not be recorded.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="border border-[#e8ebe8] bg-white p-10 text-center">
        <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-[3px] border-[#e8ebe8] border-t-brand" />
        <p className="mt-4 text-[15px] text-[#4b5563]">Loading the poll…</p>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="border-l-[3px] border-[#b42318] bg-[#fdf1ef] p-6">
        <p className="text-[16px] font-semibold text-[#8f2c21]">{error}</p>
        <p className="mt-2 text-[15px] text-[#8f2c21]">
          Check the link you were given, or contact the Secretariat on members@eaz.org.zm.
        </p>
      </div>
    );
  }

  if (!poll) return null;

  const ballotOpen = poll.status === "open" && !closed && !hasVoted;
  const showResults = poll.resultsVisible || hasVoted;

  return (
    <div className="border border-[#e8ebe8] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
      <div className="p-7 lg:p-9">
        <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-brand">
          EAZ poll · {poll.totalVotes} vote{poll.totalVotes === 1 ? "" : "s"}
        </p>
        <h1 className="mt-2 text-[26px] font-bold leading-snug text-[#111827] lg:text-[30px]">
          {poll.question}
        </h1>
        {poll.description ? (
          <p className="mt-3 text-[16.5px] leading-relaxed text-[#4b5563]">{poll.description}</p>
        ) : null}

        {notice ? (
          <p role="status" className="mt-5 border-l-[3px] border-brand bg-[#f2fbf6] px-4 py-3 text-[15px] text-[#0f5132]">
            {notice}
          </p>
        ) : null}
        {error && poll ? (
          <p role="alert" className="mt-5 border-l-[3px] border-[#b42318] bg-[#fdf1ef] px-4 py-3 text-[15px] text-[#8f2c21]">
            {error}
          </p>
        ) : null}

        {ballotOpen ? (
          <div className="mt-7 space-y-3">
            {poll.options.map((option) => (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-[16px] transition-colors ${
                  selected === option.id
                    ? "border-brand bg-[#f2fbf6] text-[#6f7a74]"
                    : "border-[#e0e5e0] text-[#8a8f98] hover:border-brand/50"
                }`}
              >
                <input
                  type="radio"
                  name="poll-option"
                  className="h-4 w-4 accent-brand"
                  value={option.id}
                  checked={selected === option.id}
                  onChange={() => setSelected(option.id)}
                />
                {option.label}
              </label>
            ))}

            {poll.identityMode === "member" ? (
              <p className="border-l-[3px] border-brand bg-[#f2fbf6] px-4 py-3 text-[15px] text-[#0f5132]">
                This poll counts one vote per member. Sign in to the member portal in this
                browser and reload this page to vote.
              </p>
            ) : null}

            {poll.collectEmail || poll.identityMode === "email" ? (
              <div className="pt-2">
                <label htmlFor="poll-email" className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#6c757d]">
                  Email address
                  {poll.identityMode === "email" ? " (required)" : " (optional)"}
                </label>
                <input
                  id="poll-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.co.zm"
                  className="mt-1.5 w-full border-[1.5px] border-[#d3ddd3] bg-[#fbfdfb] px-3.5 py-3 text-[15px] text-ink outline-none focus:border-brand"
                />
                <p className="mt-1.5 text-[12.5px] text-[#8a8f98]">
                  {poll.identityMode === "email"
                    ? "One vote is counted per email address. It is not shown to anyone else."
                    : "Used so the Association can follow up. It is not shown to anyone else."}
                </p>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void vote()}
              disabled={sending}
              className="mt-2 w-full bg-brand px-6 py-3.5 text-[15px] font-bold uppercase tracking-[0.04em] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {sending ? "Recording your vote…" : "Vote"}
            </button>
          </div>
        ) : null}

        {!ballotOpen && !showResults ? (
          <p className="mt-6 text-[16px] text-[#4b5563]">
            {poll.status === "closed" || closed
              ? "This poll has closed."
              : hasVoted
                ? "You have already voted on this poll. One vote is counted per person."
                : "This poll is not open for votes yet."}
          </p>
        ) : null}

        {showResults ? (
          <div className="mt-7 space-y-4">
            {poll.options.map((option) => {
              const total = poll.totalVotes || 1;
              const percent = Math.round(((option.votes ?? 0) / total) * 100);
              return (
                <div key={option.id}>
                  <div className="flex items-baseline justify-between gap-3 text-[15px]">
                    <span className="font-semibold text-[#8a8f98]">{option.label}</span>
                    <span className="tabular text-[#4b5563]">
                      {option.votes ?? 0} · {percent}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden bg-[#f1f4f1]">
                    <div className="h-full bg-gradient-to-r from-brand to-brand-bright" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
            <p className="pt-2 text-[13px] text-[#8a8f98]">
              {hasVoted ? "Your vote is included above." : "Results so far."} One vote per person.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
