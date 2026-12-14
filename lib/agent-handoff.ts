export const CANONICAL_ORIGIN = "https://livingdentalhealth.com";

export const TREATMENT_OPTIONS = [
  {
    value: "cleaning-exam",
    label: "60-Minute Cleaning & Exam — New Patient",
  },
  {
    value: "sedation-meet-and-greet",
    label: "Complimentary 15-Minute Meet & Greet — Anxious Patient",
  },
  {
    value: "dental-implants",
    label: "Dental Implants / 3D CBCT Consultation",
  },
  {
    value: "crowns-reconstruction",
    label: "Crowns, Veneers, or Bite Reconstruction",
  },
  {
    value: "cosmetic-aligners",
    label: "ClearCorrect Clear Aligners or Whitening",
  },
  {
    value: "oral-surgery-extraction",
    label: "Tooth Extraction, Wisdom Teeth, or Bone Grafting",
  },
  {
    value: "new-patient",
    label: "New Patient Visit or Insurance / Plan Question",
  },
  {
    value: "general-question",
    label: "General Question",
  },
] as const;

export type TreatmentSlug = (typeof TREATMENT_OPTIONS)[number]["value"];

export const CALLBACK_WINDOWS = [
  {
    value: "morning",
    label: "Tue–Fri Morning (8:00 AM–12:00 PM)",
  },
  {
    value: "afternoon",
    label: "Tue–Fri Afternoon (1:00 PM–5:00 PM)",
  },
  {
    value: "any-tue-fri",
    label: "Any Tue–Fri (8:00 AM–5:00 PM)",
  },
] as const;

export type CallbackWindowSlug = (typeof CALLBACK_WINDOWS)[number]["value"];

export type AppointmentHandoffVia = "agent" | "webmcp" | "";

export interface AppointmentPrefill {
  name: string;
  phone: string;
  email: string;
  treatment: TreatmentSlug | "";
  window: CallbackWindowSlug | "";
  via: AppointmentHandoffVia;
}

export interface ParsedAppointmentPrefill {
  prefill: AppointmentPrefill;
  hasPrefill: boolean;
  isAgentHandoff: boolean;
  prefilledFields: Array<"name" | "phone" | "email" | "treatment" | "window">;
}

const TREATMENT_SET = new Set<string>(TREATMENT_OPTIONS.map((o) => o.value));
const WINDOW_SET = new Set<string>(CALLBACK_WINDOWS.map((o) => o.value));

const TREATMENT_ALIASES: Record<string, TreatmentSlug> = {
  cleaning: "cleaning-exam",
  hygiene: "cleaning-exam",
  exam: "cleaning-exam",
  preventive: "cleaning-exam",
  "general-dentistry": "cleaning-exam",
  sedation: "sedation-meet-and-greet",
  anxiety: "sedation-meet-and-greet",
  "dental-anxiety": "sedation-meet-and-greet",
  "meet-and-greet": "sedation-meet-and-greet",
  halcion: "sedation-meet-and-greet",
  implant: "dental-implants",
  implants: "dental-implants",
  cbct: "dental-implants",
  "implants-surgery": "dental-implants",
  crown: "crowns-reconstruction",
  crowns: "crowns-reconstruction",
  veneers: "crowns-reconstruction",
  reconstruction: "crowns-reconstruction",
  "full-mouth-reconstruction": "crowns-reconstruction",
  fmr: "crowns-reconstruction",
  bite: "crowns-reconstruction",
  cosmetic: "cosmetic-aligners",
  "cosmetic-dentistry": "cosmetic-aligners",
  clearcorrect: "cosmetic-aligners",
  "clear-correct": "cosmetic-aligners",
  aligners: "cosmetic-aligners",
  whitening: "cosmetic-aligners",
  "teeth-whitening": "cosmetic-aligners",
  extraction: "oral-surgery-extraction",
  extractions: "oral-surgery-extraction",
  "dental-extractions": "oral-surgery-extraction",
  "wisdom-teeth": "oral-surgery-extraction",
  "wisdom-teeth-removal": "oral-surgery-extraction",
  "bone-grafting": "oral-surgery-extraction",
  grafting: "oral-surgery-extraction",
  "oral-surgery": "oral-surgery-extraction",
  insurance: "new-patient",
  membership: "new-patient",
  "dental-plan": "new-patient",
  "patient-info": "new-patient",
  question: "general-question",
  general: "general-question",
};

const WINDOW_ALIASES: Record<string, CallbackWindowSlug> = {
  am: "morning",
  pm: "afternoon",
  any: "any-tue-fri",
  anytime: "any-tue-fri",
  flexible: "any-tue-fri",
};

function sanitizeScalar(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function normalizeTreatmentSlug(raw: unknown): TreatmentSlug | "" {
  const clean = sanitizeScalar(raw, 80).toLowerCase();
  if (!clean) return "";
  if (TREATMENT_SET.has(clean)) return clean as TreatmentSlug;
  if (clean in TREATMENT_ALIASES) return TREATMENT_ALIASES[clean];
  for (const opt of TREATMENT_OPTIONS) {
    if (opt.label.toLowerCase() === clean) return opt.value;
  }
  return "";
}

export function normalizeCallbackWindow(raw: unknown): CallbackWindowSlug | "" {
  const clean = sanitizeScalar(raw, 40).toLowerCase();
  if (!clean) return "";
  if (WINDOW_SET.has(clean)) return clean as CallbackWindowSlug;
  if (clean in WINDOW_ALIASES) return WINDOW_ALIASES[clean];
  return "";
}

export function getTreatmentLabel(slug: string): string {
  const found = TREATMENT_OPTIONS.find((o) => o.value === slug);
  return found ? found.label : "";
}

export function getCallbackWindowLabel(slug: string): string {
  const found = CALLBACK_WINDOWS.find((o) => o.value === slug);
  return found ? found.label : "";
}

/**
 * Parses non-PHI appointment handoff query parameters from URL search strings.
 * Strictly ignores free-text `message`, `notes`, `symptoms`, `medicalHistory`,
 * or any unapproved parameter so PHI never enters client state via URLs.
 */
export function parseAppointmentPrefill(
  input:
    | URLSearchParams
    | string
    | Record<string, string | string[] | undefined>
): ParsedAppointmentPrefill {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input instanceof URLSearchParams
        ? input
        : new URLSearchParams(
            Object.entries(input).flatMap(([key, value]) => {
              if (typeof value === "string") return [[key, value]];
              if (Array.isArray(value) && typeof value[0] === "string") {
                return [[key, value[0]]];
              }
              return [];
            })
          );

  const name = sanitizeScalar(params.get("name"), 100);
  const phone = sanitizeScalar(params.get("phone"), 40);
  const email = sanitizeScalar(params.get("email"), 254);
  const treatment = normalizeTreatmentSlug(
    params.get("treatment") ?? params.get("reason")
  );
  const window = normalizeCallbackWindow(params.get("window"));
  const rawVia = sanitizeScalar(params.get("via"), 16).toLowerCase();
  const via: AppointmentHandoffVia =
    rawVia === "agent" || rawVia === "webmcp" ? rawVia : "";

  const prefilledFields: ParsedAppointmentPrefill["prefilledFields"] = [];
  if (name) prefilledFields.push("name");
  if (phone) prefilledFields.push("phone");
  if (email) prefilledFields.push("email");
  if (treatment) prefilledFields.push("treatment");
  if (window) prefilledFields.push("window");

  return {
    prefill: {
      name,
      phone,
      email,
      treatment,
      window,
      via,
    },
    hasPrefill: prefilledFields.length > 0,
    isAgentHandoff: via === "agent" || via === "webmcp",
    prefilledFields,
  };
}

export interface BuildAppointmentHandoffInput {
  treatment?: string;
  reason?: string;
  window?: string;
  name?: string;
  phone?: string;
  email?: string;
  via?: "agent" | "webmcp";
}

/**
 * Builds a strict non-PHI 1-click human handoff URL to `/contact`.
 * Free-text messages or medical history fields are never serialized into URLs.
 */
export function buildAppointmentHandoffUrl(
  input: BuildAppointmentHandoffInput,
  origin: string = CANONICAL_ORIGIN
): string {
  const base = origin.replace(/\/+$/, "");
  const url = new URL(`${base}/contact`);

  const treatment = normalizeTreatmentSlug(input.treatment ?? input.reason);
  const window = normalizeCallbackWindow(input.window);
  const name = sanitizeScalar(input.name, 100);
  const phone = sanitizeScalar(input.phone, 40);
  const email = sanitizeScalar(input.email, 254);
  const via = input.via === "webmcp" ? "webmcp" : "agent";

  if (treatment) url.searchParams.set("treatment", treatment);
  if (window) url.searchParams.set("window", window);
  if (name) url.searchParams.set("name", name);
  if (phone) url.searchParams.set("phone", phone);
  if (email) url.searchParams.set("email", email);
  url.searchParams.set("via", via);

  return url.toString();
}

export function buildTreatmentContactHref(treatment: TreatmentSlug): string {
  return `/contact?treatment=${encodeURIComponent(treatment)}#appointment-request`;
}

export function matchArticleTreatment(meta: {
  slug: string;
  title?: string;
  articleSection?: string;
  keywords?: string[];
}): TreatmentSlug {
  const haystack = [
    meta.slug,
    meta.title ?? "",
    meta.articleSection ?? "",
    ...(meta.keywords ?? []),
  ]
    .join(" ")
    .toLowerCase();

  if (
    /anxiet|sedation|halcion|fear|nervous|phobia|gentle-dentist|mental-health|dentistry-isnt-a-sprint|good-communication/.test(
      haystack
    )
  ) {
    return "sedation-meet-and-greet";
  }

  if (
    /implant|cbct|3d-guided|missing-tooth|filling-the-gap|gaps-are-meant-for-pumpkins/.test(
      haystack
    )
  ) {
    return "dental-implants";
  }

  if (
    /wisdom-teeth|extraction|dry-socket|bone-graft|grafting|oral-surgery|joint-replacement/.test(
      haystack
    )
  ) {
    return "oral-surgery-extraction";
  }

  if (
    /clearcorrect|clear-aligner|aligner|braces|whiten|cosmetic|confident-smile|two-solutions|kissable/.test(
      haystack
    )
  ) {
    return "cosmetic-aligners";
  }

  if (
    /worn-down|cracked|nightguard|bruxism|grinding|crown|veneer|reconstruction|silver-filling|amalgam|destructive-oral-habits/.test(
      haystack
    )
  ) {
    return "crowns-reconstruction";
  }

  if (
    /out-of-network|insurance|membership|new-to-bend|saving-money|choosing-the-best-dentist|transparency|not-all-dentists|meet-your-new-dentist|celebrating-25-years/.test(
      haystack
    )
  ) {
    return "new-patient";
  }

  return "cleaning-exam";
}

export function getLivingDentalFitSnapshot(
  origin: string = CANONICAL_ORIGIN
): Record<string, unknown> {
  const base = origin.replace(/\/+$/, "");
  return {
    practice: "Living Dental Health",
    legalName: "Living Dental Health, PLLC",
    practiceNpi: "1700144870",
    dentist: {
      name: "Andrew W. Engel, DMD (Dr. Andy Engel)",
      npi: "1417943010",
      education: "Oregon Health & Science University (OHSU) School of Dentistry",
      practicingInBendSince: 1998,
    },
    location: {
      streetAddress: "930 SW Yates Dr",
      city: "Bend",
      state: "OR",
      postalCode: "97702",
      neighborhood: "Westside Bend",
      serviceArea: [
        "Bend",
        "Redmond",
        "Sisters",
        "Sunriver",
        "La Pine",
        "Deschutes County",
        "Central Oregon",
      ],
    },
    contact: {
      phone: "(541) 550-5311",
      phoneE164: "+1-541-550-5311",
      email: "info@livingdentalhealth.com",
      hours: "Tuesday–Friday 8:00 AM–5:00 PM (closed Monday, Saturday, Sunday)",
      contactUrl: `${base}/contact`,
    },
    patientEligibility: "New and returning patients ages 12 and up",
    coreTreatments: TREATMENT_OPTIONS,
    callbackWindows: CALLBACK_WINDOWS,
    doesNotProvide: [
      "Endodontics / root canals (referred to trusted Bend endodontists; Dr. Engel places the final crown afterward)",
      "IV sedation, general anesthesia, or nitrous oxide (in-house comfort includes 60-minute unrushed visits, gentle local anesthesia, and mild oral Halcion conscious sedation with an adult driver)",
      "Pediatric dental care for children under age 12",
      "Invisalign-branded aligners (Living Dental Health provides ClearCorrect clear aligners)",
    ],
    handoffProtocol: {
      privacyRule:
        "Strict non-PHI URL rule: only pass name, phone, email, treatment slug, and callback window in URL parameters. Never put medical history, medications, or SSNs in URLs or web forms.",
      handoffUrlTemplate: `${base}/contact?treatment={treatment}&window={window}&name={name}&phone={phone}&email={email}&via=agent`,
      requiresHumanConfirmation: true,
    },
  };
}
