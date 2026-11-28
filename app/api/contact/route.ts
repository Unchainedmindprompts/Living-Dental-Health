import { NextResponse } from "next/server";
import { Resend } from "resend";
import { validateInquiry } from "@/lib/inquiry-validation";

export const runtime = "nodejs";
const MAX_BYTES = 16_384;

const failure = (error: string, status: number) =>
  NextResponse.json({ error }, { status });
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
    return failure(validated.error, validated.status);
  }
  const { name, email, phone, message } = validated.data;

  // Never log patient contact details or report success without a delivery transport.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return failure(unavailable, 503);
  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from:
        process.env.CONTACT_FROM_EMAIL ||
        "Living Dental Health <noreply@livingdentalhealth.com>",
      to: [process.env.CONTACT_TO_EMAIL || "info@livingdentalhealth.com"],
      ...(email ? { replyTo: email } : {}),
      subject: "New website appointment request",
      text: [
        `Name: ${name}`,
        `Email: ${email || "(not provided — phone callback requested)"}`,
        `Phone: ${phone || "(not provided)"}`,
        "",
        "Message:",
        message || "(no message)",
      ].join("\n"),
      html: `<h2>New website appointment request</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email || "(not provided — phone callback requested)")}</p><p><strong>Phone:</strong> ${escapeHtml(phone || "(not provided)")}</p><p><strong>Message:</strong><br>${escapeHtml(message || "(no message)").replace(/\n/g, "<br>")}</p>`,
    });
    if (error || !data?.id) return failure(unavailable, 502);
    return NextResponse.json({ ok: true });
  } catch {
    return failure(unavailable, 502);
  }
}
