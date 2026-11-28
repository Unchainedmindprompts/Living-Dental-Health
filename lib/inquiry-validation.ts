export const INQUIRY_LIMITS = {
  name: 100,
  email: 254,
  phone: 40,
  message: 3000,
  website: 200,
} as const;

export type InquiryData = {
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string;
};

export type InquiryValidationResult =
  | { ok: true; data: InquiryData }
  | { ok: false; status: 400 | 422; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_RE = /^[0-9+().\-\s#xextEXT]+$/;

export function validateInquiry(input: unknown): InquiryValidationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, status: 400, error: "Invalid request." };
  }

  const record = input as Record<string, unknown>;
  const data = {} as InquiryData;

  for (const [key, limit] of Object.entries(INQUIRY_LIMITS) as Array<
    [keyof InquiryData, number]
  >) {
    const raw = record[key] ?? "";
    if (typeof raw !== "string" || raw.length > limit) {
      return {
        ok: false,
        status: 422,
        error: "Please check your form fields.",
      };
    }
    data[key] = raw.trim();
  }

  if (data.website) {
    return {
      ok: false,
      status: 422,
      error: "Unable to submit this request. Please call (541) 550-5311.",
    };
  }

  if (/[\r\n]/.test(data.name + data.email + data.phone)) {
    return {
      ok: false,
      status: 422,
      error: "Please check your contact details.",
    };
  }

  if (!data.name) {
    return {
      ok: false,
      status: 422,
      error: "Please enter your name.",
    };
  }

  if (!data.email && !data.phone) {
    return {
      ok: false,
      status: 422,
      error:
        "Please provide an email address or phone number so our team can reach you.",
    };
  }

  if (data.email && !EMAIL_RE.test(data.email)) {
    return {
      ok: false,
      status: 422,
      error: "Please enter a valid email address.",
    };
  }

  if (data.phone) {
    const digits = data.phone.replace(/\D/g, "");
    if (
      digits.length < 7 ||
      digits.length > 15 ||
      !PHONE_ALLOWED_RE.test(data.phone)
    ) {
      return {
        ok: false,
        status: 422,
        error: "Please enter a valid phone number.",
      };
    }
  }

  return { ok: true, data };
}
