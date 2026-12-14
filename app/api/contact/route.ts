import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  toInquiryProblemJson,
  validateInquiry,
} from "@/lib/inquiry-validation";

export const runtime = "nodejs";
const MAX_BYTES = 16_384;

const DEFAULT_FROM_EMAIL =
  "Living Dental Health Website <inquiries@contact.kodecite.com>";
const DEFAULT_TO_EMAIL = "info@livingdentalhealth.com";

const failure = (detail: string, status: number, field?: string) =>
  NextResponse.json(toInquiryProblemJson(status, detail, field), {
    status,
    headers: { "Content-Type": "application/problem+json" },
  });

const unavailable =
  "Online requests are temporarily unavailable. Please call (541) 550-5311.";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin)
    return failure("Invalid request origin.", 403);
  if (!req.headers.get("content-type")?.includes("application/json"))
    return failure("JSON is required.", 415);
  if (Number(req.headers.get("content-length")) > MAX_BYTES)
    return failure("Request is too large.", 413);

  let input: unknown;
  try {
    const reader = req.body?.getReader();
    if (!reader) return failure("Invalid request.", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return failure("Request is too large.", 413);
      }
      chunks.push(value);
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return failure("Invalid JSON.", 400);
  }

  const validated = validateInquiry(input);
  if (!validated.ok) {
    return failure(validated.error, validated.status, validated.field);
  }
  const { name, email, phone, topicLabel, windowLabel, via, message } =
    validated.data;

  // Never log patient contact details or report success without a delivery transport.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return failure(unavailable, 503);

  const subject = topicLabel
    ? `New website appointment request — ${topicLabel}`
    : "New website appointment request";

  const textLines = [
    `Name: ${name}`,
    `Email: ${email || "(not provided — phone callback requested)"}`,
    `Phone: ${phone || "(not provided)"}`,
    ...(topicLabel ? [`Visit / Treatment: ${topicLabel}`] : []),
    ...(windowLabel ? [`Preferred Callback Window: ${windowLabel}`] : []),
    ...(via !== "human" ? [`Channel: ${via} handoff`] : []),
    "",
    "Message:",
    message || "(no scheduling note provided)",
  ];

  const htmlParts = [
    `<h2>${escapeHtml(subject)}</h2>`,
    `<p><strong>Name:</strong> ${escapeHtml(name)}</p>`,
    `<p><strong>Email:</strong> ${escapeHtml(email || "(not provided — phone callback requested)")}</p>`,
    `<p><strong>Phone:</strong> ${escapeHtml(phone || "(not provided)")}</p>`,
    ...(topicLabel
      ? [`<p><strong>Visit / Treatment:</strong> ${escapeHtml(topicLabel)}</p>`]
      : []),
    ...(windowLabel
      ? [
          `<p><strong>Preferred Callback Window:</strong> ${escapeHtml(windowLabel)}</p>`,
        ]
      : []),
    ...(via !== "human"
      ? [`<p><strong>Channel:</strong> ${escapeHtml(via)} handoff</p>`]
      : []),
    `<p><strong>Message:</strong><br>${escapeHtml(message || "(no scheduling note provided)").replace(/\n/g, "<br>")}</p>`,
  ];

  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM_EMAIL,
      to: [process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL],
      ...(email ? { replyTo: email } : {}),
      subject,
      text: textLines.join("\n"),
      html: htmlParts.join(""),
    });
    if (error || !data?.id) return failure(unavailable, 502);
    return NextResponse.json({ ok: true });
  } catch {
    return failure(unavailable, 502);
  }
}
