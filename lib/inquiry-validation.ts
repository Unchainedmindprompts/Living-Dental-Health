export const INQUIRY_LIMITS = {
  name: 100,
  email: 254,
  phone: 40,
  treatment: 64,
  reason: 160,
  window: 32,
  via: 16,
  message: 3000,
  website: 200,
} as const;

export const TREATMENT_LABELS: Record<string, string> = {
  "cleaning-exam": "60-Minute Cleaning & Exam — New Patient",
  "sedation-meet-and-greet":
    "Complimentary 15-Minute Meet & Greet — Anxious Patient",
  "dental-implants": "Dental Implants / 3D CBCT Consultation",
  "crowns-reconstruction": "Crowns, Veneers, or Bite Reconstruction",
  "cosmetic-aligners": "ClearCorrect Clear Aligners or Whitening",
  "oral-surgery-extraction":
    "Tooth Extraction, Wisdom Teeth, or Bone Grafting",
  "new-patient": "New Patient Visit or Insurance / Plan Question",
  "general-question": "General Question",
};

const TREATMENT_ALIASES: Record<string, string> = {
  cleaning: "cleaning-exam",
  hygiene: "cleaning-exam",
  exam: "cleaning-exam",
  sedation: "sedation-meet-and-greet",
  anxiety: "sedation-meet-and-greet",
  "dental-anxiety": "sedation-meet-and-greet",
  "meet-and-greet": "sedation-meet-and-greet",
  implant: "dental-implants",
  implants: "dental-implants",
  cbct: "dental-implants",
  crown: "crowns-reconstruction",
  crowns: "crowns-reconstruction",
  veneers: "crowns-reconstruction",
  reconstruction: "crowns-reconstruction",
  "full-mouth-reconstruction": "crowns-reconstruction",
  cosmetic: "cosmetic-aligners",
  clearcorrect: "cosmetic-aligners",
  aligners: "cosmetic-aligners",
  whitening: "cosmetic-aligners",
  extraction: "oral-surgery-extraction",
  extractions: "oral-surgery-extraction",
  "wisdom-teeth": "oral-surgery-extraction",
  "bone-grafting": "oral-surgery-extraction",
  insurance: "new-patient",
  membership: "new-patient",
  "dental-plan": "new-patient",
  question: "general-question",
};

export const WINDOW_LABELS: Record<string, string> = {
  morning: "Tue–Fri Morning (8:00 AM–12:00 PM)",
  afternoon: "Tue–Fri Afternoon (1:00 PM–5:00 PM)",
  "any-tue-fri": "Any Tue–Fri (8:00 AM–5:00 PM)",
};

const WINDOW_ALIASES: Record<string, string> = {
  am: "morning",
  pm: "afternoon",
  any: "any-tue-fri",
  anytime: "any-tue-fri",
  flexible: "any-tue-fri",
};

export const MIN_ELAPSED_MS = 800;

export type InquiryVia = "human" | "agent" | "webmcp";

export type InquiryData = {
  name: string;
  email: string;
  phone: string;
  treatment: string;
  reason: string;
  topicLabel: string;
  window: string;
  windowLabel: string;
  via: InquiryVia;
  message: string;
  website: string;
};

export type InquiryProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  error: string;
  field?: string;
};

export type InquiryValidationResult =
  | { ok: true; data: InquiryData }
  | { ok: false; status: 400 | 422; error: string; field?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_RE = /^[0-9+().\-\s#xextEXT]+$/;

export function toInquiryProblemJson(
  status: number,
  detail: string,
  field?: string
): InquiryProblemDetails {
  const slug =
    status === 400
      ? "invalid-request"
      : status === 403
        ? "forbidden-origin"
        : status === 413
          ? "payload-too-large"
          : status === 415
            ? "unsupported-media-type"
            : status === 422
              ? "validation-error"
              : status === 502
                ? "upstream-delivery-error"
                : status === 503
                  ? "service-unavailable"
                  : "request-error";
  const title =
    status === 400
      ? "Bad Request"
      : status === 403
        ? "Forbidden Origin"
        : status === 413
          ? "Payload Too Large"
          : status === 415
            ? "Unsupported Media Type"
            : status === 422
              ? "Unprocessable Inquiry"
              : status === 502
                ? "Upstream Delivery Failure"
                : status === 503
                  ? "Inquiry Service Unavailable"
                  : "Inquiry Error";

  return {
    type: `https://livingdentalhealth.com/problems/${slug}`,
    title,
    status,
    detail,
    error: detail,
    ...(field ? { field } : {}),
  };
}

function resolveTreatment(raw: string): { slug: string; label: string } | null {
  if (!raw) return { slug: "", label: "" };
  const lower = raw.toLowerCase();
  if (lower in TREATMENT_LABELS) {
    return { slug: lower, label: TREATMENT_LABELS[lower] };
  }
  if (lower in TREATMENT_ALIASES) {
    const slug = TREATMENT_ALIASES[lower];
    return { slug, label: TREATMENT_LABELS[slug] };
  }
  for (const [slug, label] of Object.entries(TREATMENT_LABELS)) {
    if (label.toLowerCase() === lower) {
      return { slug, label };
    }
  }
  return null;
}

export function validateInquiry(input: unknown): InquiryValidationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, status: 400, error: "Invalid request." };
  }

  const record = input as Record<string, unknown>;

  if (record.elapsedMs !== undefined && record.elapsedMs !== null) {
    if (
      typeof record.elapsedMs !== "number" ||
      !Number.isFinite(record.elapsedMs) ||
      record.elapsedMs < MIN_ELAPSED_MS
    ) {
      return {
        ok: false,
        status: 422,
        error:
          "Please take a moment to review your request before sending, or call (541) 550-5311.",
        field: "elapsedMs",
      };
    }
  }

  const rawStrings = {} as Record<keyof typeof INQUIRY_LIMITS, string>;
  for (const [key, limit] of Object.entries(INQUIRY_LIMITS) as Array<
    [keyof typeof INQUIRY_LIMITS, number]
  >) {
    const raw = record[key] ?? "";
    if (typeof raw !== "string" || raw.length > limit) {
      return {
        ok: false,
        status: 422,
        error: "Please check your form fields.",
        field: key,
      };
    }
    rawStrings[key] = raw.trim();
  }

  if (rawStrings.website) {
    return {
      ok: false,
      status: 422,
      error: "Unable to submit this request. Please call (541) 550-5311.",
      field: "website",
    };
  }

  if (
    /[\r\n]/.test(
      rawStrings.name +
        rawStrings.email +
        rawStrings.phone +
        rawStrings.treatment +
        rawStrings.reason +
        rawStrings.window
    )
  ) {
    return {
      ok: false,
      status: 422,
      error: "Please check your contact details.",
    };
  }

  if (!rawStrings.name) {
    return {
      ok: false,
      status: 422,
      error: "Please enter your name.",
      field: "name",
    };
  }

  if (!rawStrings.email && !rawStrings.phone) {
    return {
      ok: false,
      status: 422,
      error:
        "Please provide an email address or phone number so our team can reach you.",
      field: "contact",
    };
  }

  if (rawStrings.email && !EMAIL_RE.test(rawStrings.email)) {
    return {
      ok: false,
      status: 422,
      error: "Please enter a valid email address.",
      field: "email",
    };
  }

  if (rawStrings.phone) {
    const digits = rawStrings.phone.replace(/\D/g, "");
    if (
      digits.length < 7 ||
      digits.length > 15 ||
      !PHONE_ALLOWED_RE.test(rawStrings.phone)
    ) {
      return {
        ok: false,
        status: 422,
        error: "Please enter a valid phone number.",
        field: "phone",
      };
    }
  }

  let treatment = "";
  let topicLabel = "";
  if (rawStrings.treatment) {
    const resolved = resolveTreatment(rawStrings.treatment);
    if (!resolved) {
      return {
        ok: false,
        status: 422,
        error: "Please select a valid visit or treatment option.",
        field: "treatment",
      };
    }
    treatment = resolved.slug;
    topicLabel = resolved.label;
  }

  if (rawStrings.reason) {
    const resolvedReason = resolveTreatment(rawStrings.reason);
    if (resolvedReason && !treatment) {
      treatment = resolvedReason.slug;
      topicLabel = resolvedReason.label;
    } else if (!topicLabel) {
      topicLabel = rawStrings.reason;
    }
  }

  let window = "";
  let windowLabel = "";
  if (rawStrings.window) {
    const lowerWin = rawStrings.window.toLowerCase();
    const mappedWin =
      lowerWin in WINDOW_LABELS
        ? lowerWin
        : lowerWin in WINDOW_ALIASES
          ? WINDOW_ALIASES[lowerWin]
          : "";
    if (!mappedWin) {
      return {
        ok: false,
        status: 422,
        error: "Please choose a valid callback window.",
        field: "window",
      };
    }
    window = mappedWin;
    windowLabel = WINDOW_LABELS[mappedWin];
  }

  const lowerVia = rawStrings.via.toLowerCase();
  const via: InquiryVia =
    lowerVia === "agent" || lowerVia === "webmcp" ? lowerVia : "human";

  return {
    ok: true,
    data: {
      name: rawStrings.name,
      email: rawStrings.email,
      phone: rawStrings.phone,
      treatment,
      reason: rawStrings.reason,
      topicLabel,
      window,
      windowLabel,
      via,
      message: rawStrings.message,
      website: "",
    },
  };
}
