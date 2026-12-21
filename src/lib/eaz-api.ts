/**
 * Live content for the public website.
 *
 * Everything published from the member portal's Website content desk is served by
 * the EAZ API, so editing a news item, article, notice or page no longer needs a
 * deployment. If the API is unreachable the site falls back to the seeded copy in
 * `src/data/content.ts`, so a preview build never renders an empty page.
 */
import type { Post, PostType } from "@/data/content";
import { levelOfRole, type Term } from "@/data/history";

export const EAZ_API_URL = (
  process.env.NEXT_PUBLIC_EAZ_API_URL ?? "http://localhost:4000/api"
).replace(/\/+$/, "");

type ContentEntry = {
  slug: string;
  kind: string;
  title: string;
  summary: string | null;
  body?: string;
  imageFileId?: string | null;
  imageUrl?: string | null;
  author: string | null;
  publishedAt: string | null;
  createdAt: string;
};

/** The site's sections share the API's content kinds. */
const KIND_OF: Record<PostType, string> = {
  news: "news",
  article: "article",
  notice: "notice",
  conference: "conference",
  store: "store",
  service: "service",
};

const formatDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

/** One paragraph per blank-line-separated block; "• " lines stay list items. */
const paragraphs = (body: string | undefined): string[] =>
  (body ?? "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

const excerptOf = (entry: ContentEntry): string => {
  if (entry.summary?.trim()) return entry.summary.trim();
  const first = paragraphs(entry.body).find((line) => !line.startsWith("• "));
  return (first ?? "").slice(0, 180);
};

function sanitizeRichHtml(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return value
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\s(on\w+|style|src|srcdoc)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*(["'])(?!https?:|mailto:|#)[\s\S]*?\1/gi, "")
    .replace(/<(?!\/?(?:p|br|h2|h3|h4|ul|ol|li|blockquote|strong|b|em|i|u|a)\b)[^>]*>/gi, "");
}

/** Turn a portal file path (relative to the API origin) into a browser URL. */
const publicFile = (path: string | null | undefined): string | undefined => {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${EAZ_API_URL}${path}`;
};

const entryImage = (entry: ContentEntry): string | undefined =>
  publicFile(entry.imageUrl ?? (entry.imageFileId ? `/files/public/${entry.imageFileId}` : null));

function toPost(entry: ContentEntry, type: PostType): Post {
  const published = entry.publishedAt ?? entry.createdAt;
  const image = entryImage(entry);

  return {
    slug: entry.slug,
    type,
    date: formatDate(published),
    dateISO: published.slice(0, 10),
    title: entry.title,
    excerpt: excerptOf(entry),
    author: entry.author ?? "EAZ Secretariat",
    role: "Economics Association of Zambia",
    ...(image ? { image, imageAlt: entry.title } : {}),
    body: paragraphs(entry.body),
    bodyHtml: sanitizeRichHtml(entry.body),
  };
}

/** Tells an unreachable API apart from an API that answered "not found". */
async function requestState<T>(
  path: string,
): Promise<{ reachable: boolean; data: T | null }> {
  try {
    const response = await fetch(`${EAZ_API_URL}${path}`, {
      // Content changes the moment the Secretariat publishes, so never cache it.
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return { reachable: true, data: null };
    return { reachable: true, data: (await response.json()) as T };
  } catch {
    // An unreachable API must not break the page; the caller uses seeded copy.
    return { reachable: false, data: null };
  }
}

async function request<T>(path: string): Promise<T | null> {
  return (await requestState<T>(path)).data;
}

/** Published entries of one section, newest first. Null only when the API is unreachable. */
export async function getPublishedPosts(type: PostType, limit = 50): Promise<Post[] | null> {
  const result = await requestState<{ items: ContentEntry[] }>(
    `/content?kind=${KIND_OF[type]}&limit=${limit}`,
  );
  if (!result.reachable) return null;
  return (result.data?.items ?? []).map((entry) => toPost(entry, type));
}

/**
 * The History narrative. The Secretariat writes it in the portal's website desk;
 * until they do, the page keeps its built-in copy.
 */
export async function getPublishedHistory(): Promise<{
  title: string;
  body: string[];
  image?: string;
} | null> {
  const list = await request<{ items: Array<{ slug: string }> }>(
    "/content?kind=history&limit=1",
  );
  const slug = list?.items?.[0]?.slug;
  if (!slug) return null;

  // The list omits bodies, so the narrative is read from the detail route.
  const entry = await request<ContentEntry>(`/content/${encodeURIComponent(slug)}`);
  const body = paragraphs(entry?.body);
  if (!entry || body.length === 0) return null;

  return { title: entry.title, body, image: entryImage(entry) };
}

/**
 * A standing page written in the portal's website desk, served at /<slug>.
 * Only entries of kind "page" are resolved; other routes keep their own pages.
 */
export type PublishedPage = {
  slug: string;
  title: string;
  summary: string;
  image?: string;
  bodyHtml?: string;
};

export async function getPublishedPage(
  slug: string,
): Promise<{ reachable: boolean; page: PublishedPage | null }> {
  const result = await requestState<ContentEntry>(`/content/${encodeURIComponent(slug)}`);
  if (!result.reachable) return { reachable: false, page: null };
  const entry = result.data;
  if (!entry || entry.kind !== "page") return { reachable: true, page: null };

  return {
    reachable: true,
    page: {
      slug: entry.slug,
      title: entry.title,
      summary: entry.summary?.trim() ?? "",
      image: entryImage(entry),
      bodyHtml: sanitizeRichHtml(entry.body),
    },
  };
}

/* ── Leadership ─────────────────────────────────────────────────────────── */

type LivePosition = {
  id: string;
  role: string;
  fullName: string | null;
  photoUrl: string | null;
  institution: string | null;
  level: number | null;
  sortOrder: number;
};

type LiveTerm = {
  slug: string;
  label: string;
  status: string;
  theme: string;
  summary: string;
  accomplishments: string[];
  positions: LivePosition[];
};

const STATUS_LABEL: Record<string, Term["status"]> = {
  current: "Current",
  incoming: "Incoming",
  past: "Past",
};

/** The portal stores summaries as rich HTML; the site headings expect plain text. */
const plainText = (html: string | null): string =>
  (html ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

const publicPhoto = publicFile;

function toTerm(term: LiveTerm): Term {
  const positions = [...(term.positions ?? [])].sort((a, b) => {
    const levelA = a.level ?? levelOfRole(a.role);
    const levelB = b.level ?? levelOfRole(b.role);
    return levelA - levelB || a.sortOrder - b.sortOrder;
  });

  return {
    slug: term.slug,
    label: term.label,
    status: STATUS_LABEL[term.status] ?? "Past",
    theme: term.theme,
    summary: plainText(term.summary),
    accomplishments: term.accomplishments ?? [],
    leaders: positions.map((position) => ({
      role: position.role,
      name: position.fullName ?? undefined,
      photoUrl: publicPhoto(position.photoUrl),
      institution: position.institution ?? undefined,
      level: position.level ?? levelOfRole(position.role),
    })),
  };
}

/** Tells a deleted/unpublished term (404) apart from an unreachable API. */
async function requestLeadership<T>(
  path: string,
): Promise<{ reachable: boolean; data: T | null }> {
  try {
    const response = await fetch(`${EAZ_API_URL}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return { reachable: true, data: null };
    return { reachable: true, data: (await response.json()) as T };
  } catch {
    return { reachable: false, data: null };
  }
}

/** Published leadership terms, or null when the API cannot supply them. */
export async function getPublishedLeadershipTerms(): Promise<Term[] | null> {
  const payload = await request<LiveTerm[]>("/leadership/terms");
  return payload ? payload.map(toTerm) : null;
}

/**
 * One published term by slug. `term` is null when the term does not exist or is
 * unpublished; `reachable` is false only when the API could not be contacted.
 */
export async function getPublishedLeadershipTerm(
  slug: string,
): Promise<{ reachable: boolean; term: Term | null }> {
  const result = await requestLeadership<LiveTerm>(
    `/leadership/terms/${encodeURIComponent(slug)}`,
  );
  return {
    reachable: result.reachable,
    term: result.data ? toTerm(result.data) : null,
  };
}

/* ── Journal library ────────────────────────────────────────────────────── */

export type JournalLibraryItem = {
  id: string;
  slug: string | null;
  title: string;
  abstract: string;
  authors: string;
  volume: string | null;
  issue: string | null;
  doi: string | null;
  publishedAt: string | null;
  fileId: string | null;
};

/**
 * Published journal articles appear in the public library. The API makes the
 * published PDF public, so the download needs no session.
 */
export async function getPublishedJournal(limit = 12): Promise<JournalLibraryItem[]> {
  const payload = await request<{ items: JournalLibraryItem[] }>(`/journal?limit=${limit}`);
  return payload?.items ?? [];
}

export type JournalArticle = JournalLibraryItem & {
  body?: string;
  keywords?: string | null;
};

/** One published article with its full body, by slug, or null when it is not public. */
export async function getPublishedJournalArticle(slug: string): Promise<JournalArticle | null> {
  const payload = await request<JournalArticle>(`/journal/${encodeURIComponent(slug)}`);
  if (!payload || !payload.id) return null;
  return { ...payload, body: sanitizeRichHtml(payload.body) };
}

/** Public web path of a journal article: its slug, with the UUID as a fallback. */
export const journalArticlePath = (article: JournalLibraryItem): string =>
  `/resources/journal/${encodeURIComponent(article.slug ?? article.id)}`;

/**
 * A single published entry by slug. `post` is null when the entry is unpublished,
 * archived or missing; `reachable` is false only when the API cannot be contacted.
 */
export async function getPublishedPost(
  type: PostType,
  slug: string,
): Promise<{ reachable: boolean; post: Post | null }> {
  const result = await requestState<ContentEntry>(`/content/${encodeURIComponent(slug)}`);
  if (!result.reachable) return { reachable: false, post: null };
  const entry = result.data;
  if (!entry || entry.kind !== KIND_OF[type]) return { reachable: true, post: null };
  return { reachable: true, post: toPost(entry, type) };
}
