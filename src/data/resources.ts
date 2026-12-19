export type ResourceGroup = "Governance & elections" | "Publications" | "Member notices";

export type Resource = {
  title: string;
  description: string;
  group: ResourceGroup;
  date: string;
  meta: string;
  file: string;
};

export const RESOURCE_GROUPS: { name: ResourceGroup; note: string }[] = [
  {
    name: "Governance & elections",
    note: "General meeting notices, nomination circulars and the forms required to stand for office.",
  },
  {
    name: "Publications",
    note: "Newsletters, briefings and papers published by the Association and its partners.",
  },
  {
    name: "Member notices",
    note: "Circulars issued to members on membership matters and certificates.",
  },
];

export const RESOURCES: Resource[] = [
  {
    title: "Notice of the 2026 Annual General Meeting",
    description:
      "Formal notice of the 2026 AGM, including dates, venue, participation requirements and subscription reminders.",
    group: "Governance & elections",
    date: "2 July 2026",
    meta: "PDF · 152 KB",
    file: "/documents/agm-notice-2026.pdf",
  },
  {
    title: "Call for nominations — 2026 Elective Extra-Ordinary General Meeting",
    description:
      "Positions open for nomination, eligibility requirements, nomination fees and the submission checklist.",
    group: "Governance & elections",
    date: "27 July 2026",
    meta: "PDF · 249 KB",
    file: "/documents/nomination-notice-2026.pdf",
  },
  {
    title: "2026 Nomination Application Form",
    description:
      "The approved form for members contesting elective positions, to be submitted with supporting documents and proof of payment.",
    group: "Governance & elections",
    date: "1 August 2026",
    meta: "PDF · 307 KB",
    file: "/documents/nomination-form-2026.pdf",
  },
  {
    title: "EAZ Quarter 1 2026 Newsletter",
    description:
      "Insights on exchange rates, inflation, fuel price movements and other matters in the first quarter of 2026.",
    group: "Publications",
    date: "22 April 2026",
    meta: "PDF · 451 KB",
    file: "/documents/newsletter-q1-2026.pdf",
  },
  {
    title: "Insights from the Economics Association of Zambia",
    description:
      "Summary of the Association's media briefing on the state of national economic affairs, policy positions and proposed interventions.",
    group: "Publications",
    date: "11 June 2024",
    meta: "PDF · 2.1 MB",
    file: "/documents/media-briefing-insights.pdf",
  },
  {
    title: "Zambia AIV and SIPs Overview",
    description:
      "Paper presented at the brown bag discussion with the IMF Country Representative on growth, financial stability and productivity.",
    group: "Publications",
    date: "27 July 2023",
    meta: "PDF · 355 KB",
    file: "/documents/imf-selected-issues-paper.pdf",
  },
  {
    title: "Notice to members — August 2024",
    description:
      "Circular on the issuing of membership certificates, with the requirements members need to meet.",
    group: "Member notices",
    date: "13 August 2024",
    meta: "PDF · 552 KB",
    file: "/documents/notice-aug-2024.pdf",
  },
];

export function resourcesByGroup(group: ResourceGroup): Resource[] {
  return RESOURCES.filter((resource) => resource.group === group);
}

/**
 * The library proper: annual statements and publications filed by year, plus the
 * podcast. 2027 is filed ahead of publication so members can see what is coming.
 */
export type AnnualItem = {
  year: "2025" | "2026" | "2027";
  title: string;
  description: string;
  meta: string;
  file?: string;
  status: "published" | "coming";
};

export const ANNUAL_STATEMENTS: AnnualItem[] = [
  {
    year: "2027",
    title: "2027 Annual Statement and Programme of Work",
    description:
      "The Association's 2027 programme, budget and subscription schedule, tabled at the Annual General Meeting.",
    meta: "To be published after the AGM",
    status: "coming",
  },
  {
    year: "2026",
    title: "2026 Annual Statement",
    description:
      "Income and expenditure, membership numbers and the year's programme of work as approved by the Annual General Meeting.",
    meta: "PDF",
    file: "/documents/annual-statement-2026.pdf",
    status: "published",
  },
  {
    year: "2025",
    title: "2025 Annual Statement",
    description:
      "The Association's audited accounts, membership report and record of activities for 2025.",
    meta: "PDF",
    file: "/documents/annual-statement-2025.pdf",
    status: "published",
  },
];

export type PodcastEpisode = {
  title: string;
  description: string;
  duration: string;
  href: string;
};

/** Podcast episodes are linked, not hosted: the recording stays with the platform. */
export const PODCAST_EPISODES: PodcastEpisode[] = [
  {
    title: "Episode 12 — Reading the 2026 budget",
    description:
      "A conversation on the fiscal stance, revenue measures and what the budget means for households and firms.",
    duration: "42 min",
    href: "https://www.youtube.com/@EAZambia",
  },
  {
    title: "Episode 11 — The cost of doing business",
    description:
      "Members discuss regulatory pressure, energy costs and access to finance for Zambian enterprises.",
    duration: "38 min",
    href: "https://www.youtube.com/@EAZambia",
  },
  {
    title: "Episode 10 — Careers in economics",
    description:
      "Early-career economists on internships, attachments and the route from student to professional membership.",
    duration: "46 min",
    href: "https://www.youtube.com/@EAZambia",
  },
];
