"use client";

import { useEffect, useState } from "react";
import { CARD } from "./section-heading";
import { PORTAL_LOGIN_URL } from "@/lib/portal";

/**
 * Registration on the website. The fields, validation and API payload are the
 * same as the portal's application form — there is one endpoint and one record,
 * so an application started here is indistinguishable to the Secretariat.
 */
const API_URL = (process.env.NEXT_PUBLIC_EAZ_API_URL ?? "http://localhost:4000/api").replace(
  /\/+$/,
  "",
);

type Plan = {
  value: string;
  label: string;
  dues: number;
  blurb: string;
  eligibility: string;
  documents: string[];
  open: boolean;
};

const PLANS: Plan[] = [
  {
    value: "student",
    label: "Student",
    dues: 150,
    blurb: "Full-time students of economics and allied fields.",
    eligibility: "Proof of enrolment or a valid student ID.",
    documents: ["Student ID or enrolment letter", "National registration card"],
    open: true,
  },
  {
    value: "junior economist",
    label: "Junior economist",
    dues: 400,
    blurb: "Graduates in their first two years of practice.",
    eligibility: "A first degree in economics or a related field.",
    documents: ["Degree certificate or transcript", "Curriculum vitae"],
    open: true,
  },
  {
    value: "economist",
    label: "Economist",
    dues: 750,
    blurb: "Practising economists in public, private and academic work.",
    eligibility: "A degree plus at least two years of professional practice.",
    documents: ["Degree certificate or transcript", "Curriculum vitae", "Professional references"],
    open: true,
  },
  {
    value: "senior economist",
    label: "Senior economist",
    dues: 1200,
    blurb: "Economists with five or more years of practice.",
    eligibility: "Five or more years of practice and a record of contribution.",
    documents: ["Degree certificate or transcript", "Curriculum vitae", "Summary of experience"],
    open: true,
  },
  {
    value: "corporate",
    label: "Corporate",
    dues: 5000,
    blurb: "Institutions that enrol a team of economists.",
    eligibility: "A registered organisation nominating its economists.",
    documents: ["Certificate of incorporation", "Nomination letter on letterhead"],
    open: true,
  },
  {
    value: "honorary",
    label: "Honorary",
    dues: 0,
    blurb: "Conferred by the Executive Committee for distinguished service.",
    eligibility: "By nomination of the Executive Committee only.",
    documents: [],
    open: false,
  },
];

const PROVINCES = [
  "central",
  "copperbelt",
  "eastern",
  "luapula",
  "lusaka",
  "muchinga",
  "northern",
  "north_western",
  "southern",
  "western",
  "diaspora",
];

const ECONOMIST_TYPES = [
  "academic",
  "public_sector",
  "financial",
  "private_sector",
  "development",
  "independent",
  "student",
];

const EXPERTISE = [
  "Macroeconomics",
  "Microeconomics",
  "Public finance",
  "Monetary policy",
  "Development economics",
  "Agricultural economics",
  "Trade and industry",
  "Financial markets",
  "Econometrics",
  "Monitoring and evaluation",
  "Environmental economics",
  "Health economics",
];

const INTERESTS = [
  { value: "job", label: "Jobs" },
  { value: "internship", label: "Internships and attachments" },
  { value: "consulting", label: "Consulting opportunities" },
  { value: "board", label: "Board nominations" },
  { value: "research", label: "Research and grants" },
  { value: "event", label: "Workshops and conferences" },
];

const STEPS = ["Your details", "Professional profile", "Documents", "Review & submit"];

/**
 * What each class is actually asked for. A student is not asked for a role, years
 * of practice or a field of work, and an institutional membership is asked about
 * the organisation rather than the person filling the form in.
 */
type Fields = {
  role: boolean;
  years: boolean;
  expertise: boolean;
  type: boolean;
  institutionLabel: string;
  institutionPlaceholder: string;
  interests: string[];
};

const FIELDS: Record<string, Fields> = {
  student: {
    role: false,
    years: false,
    expertise: false,
    type: true,
    institutionLabel: "University or college",
    institutionPlaceholder: "University of Zambia",
    interests: ["job", "internship", "event"],
  },
  "junior economist": {
    role: true,
    years: true,
    expertise: true,
    type: true,
    institutionLabel: "Employer or institution",
    institutionPlaceholder: "Ministry of Finance and National Planning",
    interests: ["job", "internship", "consulting", "research", "event"],
  },
  economist: {
    role: true,
    years: true,
    expertise: true,
    type: true,
    institutionLabel: "Employer or institution",
    institutionPlaceholder: "Ministry of Finance and National Planning",
    interests: ["job", "internship", "consulting", "research", "event"],
  },
  "senior economist": {
    role: true,
    years: true,
    expertise: true,
    type: true,
    institutionLabel: "Employer or institution",
    institutionPlaceholder: "Ministry of Finance and National Planning",
    interests: ["job", "internship", "consulting", "board", "research", "event"],
  },
  corporate: {
    role: false,
    years: false,
    expertise: false,
    type: false,
    institutionLabel: "Organisation",
    institutionPlaceholder: "Zambia Revenue Authority",
    interests: ["event"],
  },
};

const fieldsFor = (plan: Plan | null): Fields =>
  (plan && FIELDS[plan.value]) ?? {
    role: true,
    years: true,
    expertise: true,
    type: true,
    institutionLabel: "Employer or institution",
    institutionPlaceholder: "Ministry of Finance and National Planning",
    interests: INTERESTS.map((interest) => interest.value),
  };

const pretty = (value: string): string =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const money = (amount: number): string =>
  `ZMW ${amount.toLocaleString("en-ZM", { maximumFractionDigits: 0 })}`;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 10;
const MAX_PASSWORD = 128;
const MAX_DOC_BYTES = 5 * 1024 * 1024;
/** `RegisterDto` caps expertise at eight entries and bounds years of practice. */
const MAX_EXPERTISE = 8;
const MAX_EXPERIENCE = 60;
/** The API's own telephone pattern; keep local checks from passing what it rejects. */
const PHONE_RE = /^\+?[0-9][0-9\s()-]{7,19}$/;

const GENDERS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
  { value: "undisclosed", label: "Undisclosed" },
];

type Values = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
  institution: string;
  sector: string;
  jobTitle: string;
  province: string;
  gender: string;
  dateOfBirth: string;
  economistType: string;
  experienceYears: string;
  expertise: string[];
  interests: string[];
  alerts: boolean;
  note: string;
  accepted: boolean;
};

const EMPTY: Values = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  institution: "",
  sector: "",
  jobTitle: "",
  province: "",
  gender: "",
  dateOfBirth: "",
  economistType: "",
  experienceYears: "",
  expertise: [],
  interests: [],
  alerts: true,
  note: "",
  accepted: false,
};

type StoredDraft = {
  values: Partial<Values>;
  step: number;
  documents: string[];
};

const DRAFT_PREFIX = "eaz.apply.";
const LAST_PLAN_KEY = "eaz.apply.last";

const draftKey = (planValue: string): string => `${DRAFT_PREFIX}${planValue}`;

const clampStep = (value: unknown): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(Math.max(Math.trunc(value), 0), STEPS.length - 1);
};

/** A draft keeps everything but the password, which is never written to disk. */
const restoreValues = (draft: Partial<Values>): Values => ({
  ...EMPTY,
  ...draft,
  password: "",
  confirm: "",
  expertise: Array.isArray(draft.expertise) ? draft.expertise : [],
  interests: Array.isArray(draft.interests) ? draft.interests : [],
  alerts: draft.alerts !== false,
  accepted: Boolean(draft.accepted),
});

const writeDraft = (planValue: string, values: Values, step: number, documents: string[]) => {
  try {
    const { password: _password, confirm: _confirm, ...rest } = values;
    window.localStorage.setItem(draftKey(planValue), JSON.stringify({ ...rest, step, documents }));
  } catch {
    // Storage disabled or full: the form still works.
  }
};

const readDraft = (planValue: string): StoredDraft | null => {
  try {
    const raw = window.localStorage.getItem(draftKey(planValue));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Values> & { step?: unknown; documents?: unknown };
    const { step: _step, documents: _documents, ...values } = parsed;
    return {
      values,
      step: clampStep(parsed.step),
      documents: Array.isArray(parsed.documents)
        ? parsed.documents.filter((entry): entry is string => typeof entry === "string")
        : [],
    };
  } catch {
    // A corrupt draft is not worth an error: start clean.
    return null;
  }
};

const clearDraft = (planValue: string) => {
  try {
    window.localStorage.removeItem(draftKey(planValue));
  } catch {
    // Storage disabled.
  }
};

const rememberPlan = (planValue: string) => {
  try {
    window.localStorage.setItem(LAST_PLAN_KEY, planValue);
  } catch {
    // Storage disabled.
  }
};

const forgetPlan = () => {
  try {
    window.localStorage.removeItem(LAST_PLAN_KEY);
  } catch {
    // Storage disabled.
  }
};

const input =
  "w-full rounded-[4px] border-[1.5px] border-[#d3ddd3] bg-[#fbfdfb] px-3.5 py-3 text-[14.5px] text-ink placeholder:text-[#98a2b3] outline-none transition-colors hover:border-[#bccabc] focus:border-[#9fbca9] focus:bg-white";

/**
 * The website holds no session of its own, so the evidence attached on the
 * documents step is posted by signing in once with the password just chosen.
 * Best effort: a failed upload never costs the applicant their application.
 */
async function attachDocuments(
  email: string,
  password: string,
  attachments: { label: string; file: File }[],
): Promise<number> {
  if (attachments.length === 0) return 0;

  try {
    const login = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, remember: false }),
    });
    if (!login.ok) return 0;

    const session = (await login.json().catch(() => null)) as { accessToken?: string } | null;
    if (!session?.accessToken) return 0;

    let attached = 0;
    for (const attachment of attachments) {
      const form = new FormData();
      form.append("file", attachment.file);
      form.append("kind", "qualification");
      const stored = await fetch(`${API_URL}/files`, {
        method: "POST",
        headers: { Authorization: `Bearer ${session.accessToken}` },
        body: form,
      });
      if (!stored.ok) continue;

      const record = (await stored.json().catch(() => null)) as { id?: string } | null;
      if (!record?.id) continue;

      const saved = await fetch(`${API_URL}/qualifications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({ label: attachment.label, fileId: record.id }),
      });
      if (saved.ok) attached += 1;
    }

    return attached;
  } catch {
    return 0;
  }
}

export function RegisterFlow() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  // Keyed by the document each class asks for, so every plan gets its own slot.
  const [files, setFiles] = useState<Record<string, File>>({});
  const [docError, setDocError] = useState<string | null>(null);
  const [uploadSummary, setUploadSummary] = useState<{ attached: number; total: number } | null>(
    null,
  );
  const [restoredAt, setRestoredAt] = useState<number | null>(null);
  const [restoredDocs, setRestoredDocs] = useState<string[]>([]);

  // A returning applicant picks up the class and step they left on this device.
  useEffect(() => {
    try {
      const lastPlan = window.localStorage.getItem(LAST_PLAN_KEY);
      if (!lastPlan) return;
      const entry = PLANS.find((candidate) => candidate.value === lastPlan && candidate.open);
      if (!entry) return;
      const draft = readDraft(entry.value);
      setPlan(entry);
      if (!draft) return;
      setValues(restoreValues(draft.values));
      setStep(draft.step);
      setRestoredAt(draft.step);
      setRestoredDocs(draft.documents);
    } catch {
      // Storage disabled: start clean.
    }
  }, []);

  // Each class keeps its own draft, so switching does not overwrite another.
  useEffect(() => {
    if (!plan || done) return;
    writeDraft(plan.value, values, step, Object.keys(files));
  }, [plan, values, step, files, done]);

  const fields = fieldsFor(plan);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const toggle = (key: "expertise" | "interests", value: string) => {
    if (
      key === "expertise" &&
      !values.expertise.includes(value) &&
      values.expertise.length >= MAX_EXPERTISE
    ) {
      setErrors((current) => ({
        ...current,
        expertise: `Choose up to ${MAX_EXPERTISE} fields.`,
      }));
      return;
    }
    setValues((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((entry) => entry !== value)
        : [...current[key], value],
    }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const saveDraft = () => {
    if (!plan) return;
    writeDraft(plan.value, values, step, Object.keys(files));
  };

  const openPlan = (entry: Plan) => {
    saveDraft();
    const draft = readDraft(entry.value);
    setPlan(entry);
    setErrors({});
    setFormError(null);
    setDocError(null);
    setFiles({});
    setStep(draft ? draft.step : 0);
    setValues(draft ? restoreValues(draft.values) : EMPTY);
    setRestoredAt(draft ? draft.step : null);
    setRestoredDocs(draft?.documents ?? []);
    rememberPlan(entry.value);
    document.getElementById("application")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /** Mirrors `RegisterDto`, so a form that passes here cannot come back 400. */
  const validate = (index: number): boolean => {
    const next: typeof errors = {};

    if (index === 0) {
      const first = values.firstName.trim();
      const last = values.lastName.trim();
      const email = values.email.trim();
      const phone = values.phone.trim();
      if (!first) next.firstName = "Enter your first name.";
      else if (first.length > 100) next.firstName = "Keep your first name under 100 characters.";
      if (!last) next.lastName = "Enter your surname.";
      else if (last.length > 100) next.lastName = "Keep your surname under 100 characters.";
      if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address.";
      else if (email.length > 254) next.email = "Keep your email under 254 characters.";
      if (!PHONE_RE.test(phone)) {
        next.phone = "Enter a reachable telephone number, for example +260 97 000 0000.";
      }
      if (values.password.length < MIN_PASSWORD) {
        next.password = `Use at least ${MIN_PASSWORD} characters.`;
      } else if (values.password.length > MAX_PASSWORD) {
        next.password = `Keep your password under ${MAX_PASSWORD} characters.`;
      } else if (values.confirm !== values.password) {
        next.confirm = "Passwords do not match.";
      }
      if (!values.accepted) next.accepted = "Accept the terms to continue.";
    }

    if (index === 1) {
      const fields = fieldsFor(plan);
      if (!values.institution.trim()) {
        next.institution = `Enter your ${fields.institutionLabel.toLowerCase()}.`;
      } else if (values.institution.trim().length > 160) {
        next.institution = "Keep this under 160 characters.";
      }
      if (!values.province) next.province = "Choose your province.";
      if (fields.type && !values.economistType) {
        next.economistType = "Choose the type of economist you are.";
      }
      if (fields.expertise && values.expertise.length === 0) {
        next.expertise = "Pick at least one field you work in.";
      } else if (values.expertise.length > MAX_EXPERTISE) {
        next.expertise = `Choose up to ${MAX_EXPERTISE} fields.`;
      }
      if (values.jobTitle.trim().length > 120) {
        next.jobTitle = "Keep your role under 120 characters.";
      }
      if (values.sector.trim().length > 80) {
        next.sector = "Keep your sector under 80 characters.";
      }
      if (values.experienceYears.trim() && !/^\d+$/.test(values.experienceYears.trim())) {
        next.experienceYears = "Enter a whole number of years.";
      } else if (values.experienceYears.trim() && Number(values.experienceYears) > MAX_EXPERIENCE) {
        next.experienceYears = `Years of experience cannot exceed ${MAX_EXPERIENCE}.`;
      }
      if (values.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(values.dateOfBirth)) {
        next.dateOfBirth = "Enter your date of birth as YYYY-MM-DD.";
      }
    }

    if (index === 2) {
      const missing = (plan?.documents ?? []).filter((document) => !files[document]);
      setDocError(
        missing.length === 1
          ? `Attach ${missing[0].toLowerCase()} so the Secretariat can verify your class.`
          : missing.length > 1
            ? `Attach the ${missing.length} remaining documents before continuing.`
            : null,
      );
      if (values.note.trim().length > 1000) {
        next.note = "Keep your note under 1,000 characters.";
      }
      if (missing.length > 0) {
        setErrors(next);
        setFormError(null);
        return false;
      }
    }

    setErrors(next);
    setFormError(null);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!plan) return;
    for (let index = 0; index < STEPS.length - 1; index += 1) {
      if (!validate(index)) {
        setStep(index);
        return;
      }
    }

    setPending(true);
    setFormError(null);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          password: values.password,
          acceptedTerms: values.accepted,
          // The API's own class names, not the plan labels shown on the page.
          category: plan.value,
          province: values.province,
          institution: values.institution.trim(),
          sector: values.sector.trim() || undefined,
          gender: values.gender || undefined,
          dateOfBirth: values.dateOfBirth || undefined,
          // Corporate membership hides the select; an empty string is not "absent".
          economistType: fieldsFor(plan).type ? values.economistType : undefined,
          jobTitle: fieldsFor(plan).role ? values.jobTitle.trim() || undefined : undefined,
          areasOfExpertise: fieldsFor(plan).expertise ? values.expertise : [],
          experienceYears:
            fieldsFor(plan).years && values.experienceYears
              ? Number(values.experienceYears)
              : undefined,
          opportunityInterests: values.interests.filter((interest) =>
            fieldsFor(plan).interests.includes(interest),
          ),
          opportunityAlerts: values.alerts,
          note: values.note.trim() || undefined,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { message?: string | string[] }
        | null;

      if (!response.ok) {
        const message = payload?.message;
        setFormError(
          Array.isArray(message)
            ? message[0]
            : (message ?? "We could not submit your application. Please try again."),
        );
        return;
      }

      // The account exists: sign in once with the password just chosen so the
      // evidence attached on the documents step lands on the application the
      // officer will read.
      const attachments = plan.documents.flatMap((document) => {
        const file = files[document];
        return file ? [{ label: document, file }] : [];
      });
      const attached = await attachDocuments(values.email.trim(), values.password, attachments);
      setUploadSummary({ attached, total: attachments.length });

      // The application exists now: there is nothing left to resume.
      clearDraft(plan.value);
      forgetPlan();
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError("The EAZ server could not be reached. Please try again in a moment.");
    } finally {
      setPending(false);
    }
  };

  if (done && plan) {
    return (
      <div className="w-full border border-[#e8e8e8] bg-white p-7 md:p-9">
        <h2 className="text-[24px] font-bold text-ink">Application submitted</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#6c757d]">
          Your {plan.label.toLowerCase()} application is with the Secretariat and your account at{" "}
          <strong className="text-ink">{values.email}</strong> is open. There is nothing to confirm —
          sign in to follow it.
        </p>
        {uploadSummary && uploadSummary.total > 0 ? (
          <p className="mt-2 text-[13px] leading-relaxed text-[#6c757d]">
            {uploadSummary.attached === uploadSummary.total
              ? `${uploadSummary.total} document${uploadSummary.total === 1 ? "" : "s"} attached to your application.`
              : `${uploadSummary.attached} of ${uploadSummary.total} documents attached. Add the rest from the portal.`}
          </p>
        ) : null}
        <ol className="mt-4 space-y-2">
          {[
            "Sign in to the portal to see your application status.",
            "A membership officer reviews your class and documents.",
            "A second officer approves, returns or declines it.",
            `Once approved, pay ${money(plan.dues)} for the year to activate your membership.`,
          ].map((line, index) => (
            <li key={line} className="flex gap-2.5 border border-[#eee] bg-[#fafafa] px-3.5 py-2.5">
              <span className="text-[12px] font-bold text-brand">{index + 1}</span>
              <span className="text-[13px] leading-relaxed text-[#6c757d]">{line}</span>
            </li>
          ))}
        </ol>
        <a
          href={`${PORTAL_LOGIN_URL}?next=/status`}
          className="mt-5 inline-flex h-11 items-center justify-center bg-brand px-5 text-[13px] font-bold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark"
        >
          Sign in and track my application
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-[24px] font-bold text-ink">Choose your class of membership</h2>
        <p className="mt-1.5 max-w-[680px] text-[14px] leading-relaxed text-[#6c757d]">
          Each class has its own dues, benefits and entry requirements. Pick one to open the
          application — you can change it before you submit.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PLANS.map((entry) => {
            const active = plan?.value === entry.value;
            return (
              <div
                key={entry.value}
                className={`relative flex flex-col transition-colors ${CARD} ${
                  active ? "bg-[#f5fbf7]" : "bg-white"
                } ${entry.open ? "" : "opacity-70"}`}
              >
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[15.5px] font-bold text-ink">{entry.label}</p>
                    <p className="text-right text-[15px] font-bold text-brand">
                      {entry.dues === 0 ? "No dues" : money(entry.dues)}
                    </p>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#6c757d]">{entry.blurb}</p>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-[#98a2b3]">
                    {entry.eligibility}
                  </p>
                  <div className="mt-3">
                    {entry.open ? (
                      <button
                        type="button"
                        onClick={() => openPlan(entry)}
                        className={`h-10 w-full border-2 text-[11.5px] font-bold uppercase tracking-[0.06em] shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-colors ${
                          active
                            ? "border-transparent bg-brand text-white"
                            : "border-transparent text-brand-deep hover:bg-brand-deep hover:text-white"
                        }`}
                      >
                        {active ? "Selected" : `Choose ${entry.label}`}
                      </button>
                    ) : (
                      <p className="border border-dashed border-[#e0e0e0] py-2.5 text-center text-[11px] font-semibold text-[#98a2b3]">
                        By nomination only
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {plan ? (
        <section id="application" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand">
                Step {step + 1} of {STEPS.length}
              </p>
              <h2 className="mt-1 text-[24px] font-bold text-ink">
                Apply for {plan.label} membership
              </h2>
            </div>
            <p className="text-[13px] text-[#6c757d]">
              {money(plan.dues)} a year · pay only after approval
            </p>
          </div>

          <ol className="mt-4 flex items-center gap-2">
            {STEPS.map((label, index) => (
              <li key={label} className="flex flex-1 items-center gap-2">
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                    index < step
                      ? "bg-brand text-white"
                      : index === step
                        ? "border border-brand bg-white text-brand"
                        : "border border-[#e0e0e0] bg-white text-[#98a2b3]"
                  }`}
                >
                  {index < step ? "✓" : index + 1}
                </span>
                <span
                  className={`truncate text-[12px] font-semibold ${
                    index === step ? "text-ink" : "text-[#98a2b3]"
                  }`}
                >
                  {label}
                </span>
                {index < STEPS.length - 1 ? <span className="h-px flex-1 bg-[#e8e8e8]" /> : null}
              </li>
            ))}
          </ol>

          {restoredAt === step ? (
            <p className="mt-4 border border-[#eee] bg-[#fafafa] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#6c757d]">
              We restored this application from your last visit on this device. Passwords are never
              saved, so enter yours again before submitting.
              {restoredDocs.length > 0
                ? ` The documents you attached earlier (${restoredDocs.join(", ")}) have to be chosen again.`
                : ""}
            </p>
          ) : null}

          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px] lg:items-start">
            <div className="border border-[#e8e8e8] bg-white p-5">
              {step === 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Box label="First name" id="w-first" error={errors.firstName}>
                    <input
                      id="w-first"
                      className={input}
                      value={values.firstName}
                      maxLength={100}
                      onChange={(event) => set("firstName", event.target.value)}
                      placeholder="Chanda"
                    />
                  </Box>
                  <Box label="Surname" id="w-last" error={errors.lastName}>
                    <input
                      id="w-last"
                      className={input}
                      value={values.lastName}
                      maxLength={100}
                      onChange={(event) => set("lastName", event.target.value)}
                      placeholder="Mwansa"
                    />
                  </Box>
                  <Box label="Email address" id="w-email" error={errors.email}>
                    <input
                      id="w-email"
                      type="email"
                      className={input}
                      value={values.email}
                      maxLength={254}
                      onChange={(event) => set("email", event.target.value)}
                      placeholder="you@example.co.zm"
                    />
                  </Box>
                  <Box label="Telephone" id="w-phone" error={errors.phone}>
                    <input
                      id="w-phone"
                      type="tel"
                      className={input}
                      value={values.phone}
                      maxLength={20}
                      onChange={(event) => set("phone", event.target.value)}
                      placeholder="+260 97 000 0000"
                    />
                  </Box>
                  <Box
                    label="Password"
                    id="w-password"
                    hint={`At least ${MIN_PASSWORD} characters.`}
                    error={errors.password}
                  >
                    <PasswordField
                      id="w-password"
                      autoComplete="new-password"
                      maxLength={MAX_PASSWORD}
                      value={values.password}
                      onChange={(value) => set("password", value)}
                    />
                  </Box>
                  <Box label="Confirm password" id="w-confirm" error={errors.confirm}>
                    <PasswordField
                      id="w-confirm"
                      autoComplete="new-password"
                      maxLength={MAX_PASSWORD}
                      value={values.confirm}
                      onChange={(value) => set("confirm", value)}
                    />
                  </Box>
                  <div className="sm:col-span-2">
                    <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-relaxed text-[#6c757d]">
                      <input
                        type="checkbox"
                        checked={values.accepted}
                        onChange={(event) => set("accepted", event.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-brand"
                      />
                      <span>
                        I accept the Association&rsquo;s terms of use and privacy policy, and
                        consent to the Secretariat processing my details.
                      </span>
                    </label>
                    {errors.accepted ? (
                      <p className="mt-1.5 text-[12px] font-semibold text-[#b42318]">
                        {errors.accepted}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Box
                      label={fields.institutionLabel}
                      id="w-institution"
                      error={errors.institution}
                    >
                      <input
                        id="w-institution"
                        className={input}
                        value={values.institution}
                        maxLength={160}
                        onChange={(event) => set("institution", event.target.value)}
                        placeholder={fields.institutionPlaceholder}
                      />
                    </Box>
                    {fields.role ? (
                      <Box label="Your role" id="w-job" hint="Optional" error={errors.jobTitle}>
                        <input
                          id="w-job"
                          className={input}
                          value={values.jobTitle}
                          maxLength={120}
                          onChange={(event) => set("jobTitle", event.target.value)}
                          placeholder="Monitoring and Evaluation Officer"
                        />
                      </Box>
                    ) : null}
                    <Box label="Sector" id="w-sector" hint="Optional" error={errors.sector}>
                      <input
                        id="w-sector"
                        className={input}
                        value={values.sector}
                        maxLength={80}
                        onChange={(event) => set("sector", event.target.value)}
                        placeholder="Public sector / policy"
                      />
                    </Box>
                    <Box label="Gender" id="w-gender" hint="Optional — anonymised reporting only.">
                      <select
                        id="w-gender"
                        className={input}
                        value={values.gender}
                        onChange={(event) => set("gender", event.target.value)}
                      >
                        <option value="">Prefer not to say</option>
                        {GENDERS.map((gender) => (
                          <option key={gender.value} value={gender.value}>
                            {gender.label}
                          </option>
                        ))}
                      </select>
                    </Box>
                    <Box
                      label="Date of birth"
                      id="w-dob"
                      hint="Optional — we only ever chart an age band."
                      error={errors.dateOfBirth}
                    >
                      <input
                        id="w-dob"
                        type="date"
                        className={input}
                        value={values.dateOfBirth}
                        onChange={(event) => set("dateOfBirth", event.target.value)}
                      />
                    </Box>
                    <Box label="Province" id="w-province" error={errors.province}>
                      <select
                        id="w-province"
                        className={input}
                        value={values.province}
                        onChange={(event) => set("province", event.target.value)}
                      >
                        <option value="">Choose…</option>
                        {PROVINCES.map((province) => (
                          <option key={province} value={province}>
                            {pretty(province)}
                          </option>
                        ))}
                      </select>
                    </Box>
                    {fields.type ? (
                      <Box label="Type of economist" id="w-type" error={errors.economistType}>
                        <select
                          id="w-type"
                          className={input}
                          value={values.economistType}
                          onChange={(event) => set("economistType", event.target.value)}
                        >
                          <option value="">Choose…</option>
                          {ECONOMIST_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {pretty(type)}
                            </option>
                          ))}
                        </select>
                      </Box>
                    ) : null}
                    {fields.years ? (
                      <Box
                        label="Years of experience"
                        id="w-years"
                        hint="Optional"
                        error={errors.experienceYears}
                      >
                        <input
                          id="w-years"
                          type="number"
                          min={0}
                          max={60}
                          className={input}
                          value={values.experienceYears}
                          onChange={(event) => set("experienceYears", event.target.value)}
                          placeholder="0"
                        />
                      </Box>
                    ) : null}
                  </div>

                  {fields.expertise ? (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#6c757d]">
                      Fields you work in
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {EXPERTISE.map((field) => {
                        const active = values.expertise.includes(field);
                        return (
                          <button
                            key={field}
                            type="button"
                            onClick={() => toggle("expertise", field)}
                            className={`border px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                              active
                                ? "border-brand bg-[#f5fbf7] text-brand-deep"
                                : "border-[#e0e0e0] bg-white text-[#6c757d]"
                            }`}
                          >
                            {field}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#98a2b3]">
                      Choose up to {MAX_EXPERTISE} fields.
                    </p>
                    {errors.expertise ? (
                      <p className="mt-1.5 text-[12px] font-semibold text-[#b42318]">
                        {errors.expertise}
                      </p>
                    ) : null}
                  </div>
                  ) : null}

                  <div className="border border-[#eee] bg-[#fafafa] p-3.5">
                    <p className="text-[13px] font-bold text-ink">Opportunities you want</p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {INTERESTS.filter((interest) => fields.interests.includes(interest.value)).map((interest) => (
                        <label
                          key={interest.value}
                          className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[#6c757d]"
                        >
                          <input
                            type="checkbox"
                            checked={values.interests.includes(interest.value)}
                            onChange={() => toggle("interests", interest.value)}
                            className="h-4 w-4 accent-brand"
                          />
                          {interest.label}
                        </label>
                      ))}
                    </div>
                    <label className="mt-2 flex cursor-pointer items-center gap-2 text-[12.5px] text-[#6c757d]">
                      <input
                        type="checkbox"
                        checked={values.alerts}
                        onChange={(event) => set("alerts", event.target.checked)}
                        className="h-4 w-4 accent-brand"
                      />
                      Email me when a matching opportunity is published
                    </label>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <p className="text-[13px] leading-relaxed text-[#6c757d]">
                    Attach what the Secretariat checks for the {plan.label.toLowerCase()} class —
                    each item below has its own slot. You can add more from the portal later.
                  </p>

                  {restoredDocs.length > 0 && Object.keys(files).length === 0 ? (
                    <p className="border border-[#f0e0c0] bg-[#fdf9f0] px-3.5 py-3 text-[12px] leading-relaxed text-[#7c4a0a]">
                      Previously attached: {restoredDocs.join(", ")}. Files cannot be stored on this
                      device, so choose them again.
                    </p>
                  ) : null}

                  {plan.documents.length > 0 ? (
                    <div className="space-y-2">
                      {plan.documents.map((document, index) => {
                        const chosen = files[document];
                        const invalid = Boolean(docError) && !chosen;
                        return (
                          <div
                            key={document}
                            className={`border px-3.5 py-3 ${
                              invalid ? "border-[#f0c9c6] bg-[#fdf3f2]" : "border-[#eee] bg-[#fafafa]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[12.5px] font-bold text-ink">
                                {index + 1}. {document}
                              </p>
                              {chosen ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFiles((current) => {
                                      const next = { ...current };
                                      delete next[document];
                                      return next;
                                    })
                                  }
                                  className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#6c757d] hover:text-[#a4231a]"
                                >
                                  Remove
                                </button>
                              ) : null}
                            </div>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              aria-label={`Attach ${document}`}
                              onChange={(event) => {
                                const picked = event.target.files?.[0];
                                event.target.value = "";
                                if (!picked) return;
                                if (picked.size > MAX_DOC_BYTES) {
                                  setDocError(`${document} must be 5 MB or smaller.`);
                                  return;
                                }
                                setFiles((current) => ({ ...current, [document]: picked }));
                                setDocError(null);
                              }}
                              className="mt-2 block w-full text-[11.5px] text-[#6c757d] file:mr-2 file:border file:border-[#dcdcdc] file:bg-white file:px-2.5 file:py-1.5 file:text-[11px] file:font-bold file:uppercase file:tracking-[0.06em] file:text-ink"
                            />
                            <p className="mt-1.5 truncate text-[11.5px] text-[#98a2b3]">
                              {chosen ? chosen.name : "PDF, Word or a clear photo · up to 5 MB"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="border border-[#eee] bg-[#fafafa] px-3.5 py-3 text-[12.5px] text-[#6c757d]">
                      This class asks for no documents.
                    </p>
                  )}

                  {docError ? (
                    <p role="alert" className="border border-[#f0c9c6] bg-[#fdf3f2] px-3.5 py-3 text-[12.5px] text-[#a4231a]">
                      {docError}
                    </p>
                  ) : null}

                  <Box
                    label="A note for the Secretariat"
                    id="w-note"
                    hint="Optional"
                    error={errors.note}
                  >
                    <textarea
                      id="w-note"
                      rows={4}
                      className={input}
                      maxLength={1000}
                      value={values.note}
                      onChange={(event) => set("note", event.target.value)}
                      placeholder="Tell us about your work, or what supports your claim to this class."
                    />
                  </Box>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <dl className="divide-y divide-[#eee] border border-[#eee]">
                    {[
                      ["Name", `${values.firstName} ${values.lastName}`.trim() || "—"],
                      ["Email", values.email || "—"],
                      ["Telephone", values.phone || "—"],
                      ["Employer", values.institution || "—"],
                      ["Role", values.jobTitle || "—"],
                      ["Sector", values.sector || "—"],
                      [
                        "Gender",
                        GENDERS.find((gender) => gender.value === values.gender)?.label ?? "—",
                      ],
                      ["Date of birth", values.dateOfBirth || "—"],
                      ["Province", values.province ? pretty(values.province) : "—"],
                      ["Type of economist", values.economistType ? pretty(values.economistType) : "—"],
                      ["Experience", values.experienceYears ? `${values.experienceYears} years` : "—"],
                      ["Fields", values.expertise.join(", ") || "—"],
                      [
                        "Opportunities",
                        values.interests.length ? values.interests.map(pretty).join(", ") : "None selected",
                      ],
                      [
                        "Documents",
                        plan.documents.filter((document) => files[document]).length > 0
                          ? plan.documents.filter((document) => files[document]).join(", ")
                          : "None attached",
                      ],
                      ["Note", values.note.trim() || "None"],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-start justify-between gap-6 px-3.5 py-2.5">
                        <dt className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#98a2b3]">
                          {label}
                        </dt>
                        <dd className="max-w-[62%] text-right text-[13px] text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="border border-[#eee] bg-[#fafafa] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#6c757d]">
                    Submitting sends this to the Secretariat for review. Payment is not part of
                    this step — you pay {money(plan.dues)} from the portal once your class is
                    approved.
                  </p>

                  {formError ? (
                    <p role="alert" className="border border-[#f0c9c6] bg-[#fdf3f2] px-3.5 py-3 text-[12.5px] text-[#a4231a]">
                      {formError}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#eee] pt-4">
                <button
                  type="button"
                  onClick={() => setStep((current) => Math.max(0, current - 1))}
                  disabled={step === 0 || pending}
                  className="h-10 border border-[#dcdcdc] px-4 text-[12px] font-bold uppercase tracking-[0.06em] text-ink disabled:opacity-50"
                >
                  Back
                </button>
                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (validate(step)) setStep((current) => current + 1);
                    }}
                    className="h-10 bg-brand px-5 text-[12px] font-bold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void submit()}
                    disabled={pending}
                    className="h-10 bg-brand px-5 text-[12px] font-bold uppercase tracking-[0.06em] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
                  >
                    {pending ? "Submitting…" : "Submit application"}
                  </button>
                )}
              </div>
            </div>

            <aside className="border border-[#e8e8e8] bg-white p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#98a2b3]">
                Applying for
              </p>
              <p className="mt-1 text-[15.5px] font-bold text-ink">{plan.label}</p>
              <p className="text-[13px] font-semibold text-brand">
                {plan.dues === 0 ? "No annual dues" : `${money(plan.dues)} a year`}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-[#6c757d]">{plan.eligibility}</p>
              <button
                type="button"
                onClick={() => {
                  saveDraft();
                  setPlan(null);
                  setStep(0);
                  setFiles({});
                  setDocError(null);
                  setRestoredAt(null);
                  setRestoredDocs([]);
                }}
                className="mt-3 text-[12px] font-bold text-brand uppercase tracking-[0.04em]"
              >
                Change class
              </button>
            </aside>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Box({
  label,
  id,
  hint,
  error,
  children,
}: {
  label: string;
  id: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#6c757d]"
      >
        {label}
      </label>
      {children}
      {hint && !error ? <p className="mt-1.5 text-[12px] text-[#98a2b3]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="mt-1.5 text-[12px] font-semibold text-[#b42318]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function PasswordField({
  id,
  value,
  onChange,
  autoComplete,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  maxLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        maxLength={maxLength}
        className={`${input} pr-11`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="••••••••"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-pressed={visible}
        aria-label={visible ? "Hide password" : "Show password"}
        title={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[#6c757d] transition-colors hover:text-brand"
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-[18px] w-[18px]"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1.75 10S4.9 4.75 10 4.75 18.25 10 18.25 10 15.1 15.25 10 15.25 1.75 10 1.75 10Z" />
      <circle cx="10" cy="10" r="2.5" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-[18px] w-[18px]"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8.4 4.9A8.7 8.7 0 0 1 10 4.75c5.1 0 8.25 5.25 8.25 5.25a15.4 15.4 0 0 1-2.7 3.35" />
      <path d="M5.2 6.1A15.7 15.7 0 0 0 1.75 10S4.9 15.25 10 15.25c1.1 0 2.1-.24 3-.64" />
      <path d="M8.35 8.35a2.5 2.5 0 0 0 3.3 3.3" />
      <path d="M2.75 2.75l14.5 14.5" />
    </svg>
  );
}
