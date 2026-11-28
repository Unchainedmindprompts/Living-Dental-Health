"use client";

import { useRef, useState } from "react";
import { trackConversion } from "@/lib/analytics";
import { validateInquiry } from "@/lib/inquiry-validation";

const CREAM = "#F5F0E8";
const SAGE_DEEP = "#556649";
const FIELD_BORDER = "rgba(245,240,232,0.45)";
const FIELD_BORDER_FOCUS = "rgba(245,240,232,1)";
const LABEL_COLOR = CREAM;

type Status = "idle" | "submitting" | "sent" | "error";

export default function ContactForm() {
  const sending = useRef(false);
  const [website, setWebsite] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    setErrorMsg("");

    const check = validateInquiry({ name, email, phone, message, website });
    if (!check.ok) {
      setStatus("error");
      setErrorMsg(check.error);
      return;
    }

    sending.current = true;
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(
          data.error || "Something went wrong. Please try again."
        );
      }
      const result = await res.json();
      if (result.ok !== true)
        throw new Error(
          "Please call (541) 550-5311 to confirm your request."
        );
      setStatus("sent");
      trackConversion("contact_request_sent");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      sending.current = false;
    }
  }

  if (status === "sent") {
    return (
      <div
        className="mx-auto max-w-[560px] border px-8 py-12 text-center"
        style={{ borderColor: FIELD_BORDER, color: CREAM }}
        role="status"
        aria-live="polite"
      >
        <p
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: LABEL_COLOR }}
        >
          Request sent
        </p>
        <p className="mt-5 font-serif-italic text-[28px] leading-[1.2] sm:text-[32px]">
          Thanks — we&rsquo;ll be in touch.
        </p>
        <p
          className="mx-auto mt-4 max-w-[380px] font-inter text-[14px] font-light leading-[1.7]"
          style={{ color: CREAM }}
        >
          Your appointment is not booked yet. Our front desk will contact you to
          confirm a visit, usually within one business day. For anything urgent,
          please call (541) 550&#8209;5311.
        </p>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto max-w-[640px]"
      aria-describedby={errorMsg ? "contact-error" : "contact-helper"}
    >
      <div hidden aria-hidden="true">
        <label>
          Leave this field empty
          <input
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        <Field
          label="Name"
          name="name"
          required
          value={name}
          onChange={setName}
          autoComplete="name"
          disabled={submitting}
        />
        <Field
          label="Phone (or email below)"
          name="phone"
          type="tel"
          value={phone}
          onChange={setPhone}
          autoComplete="tel"
          disabled={submitting}
        />
      </div>
      <div className="mt-5 sm:mt-6">
        <Field
          label="Email (or phone above)"
          name="email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          disabled={submitting}
        />
      </div>
      <div className="mt-5 sm:mt-6">
        <Field
          label="What's on your mind? (optional)"
          name="message"
          multiline
          value={message}
          onChange={setMessage}
          disabled={submitting}
        />
      </div>

      {errorMsg ? (
        <p
          id="contact-error"
          role="alert"
          className="mt-5 font-inter text-[13px]"
          style={{ color: "#F2D6C0" }}
        >
          {errorMsg}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col items-start gap-4 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center rounded-full px-9 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
          style={{ backgroundColor: CREAM, color: SAGE_DEEP }}
          onMouseEnter={(e) => {
            if (!submitting) e.currentTarget.style.backgroundColor = "#FFFFFF";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = CREAM;
          }}
        >
          {submitting ? "Sending…" : "Request an appointment"}
        </button>
        <p
          id="contact-helper"
          className="max-w-[300px] font-inter text-[12px] font-light leading-[1.6]"
          style={{ color: LABEL_COLOR }}
        >
          Share your name and either a phone number or email. Please do not
          include sensitive medical history in this public form.
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  required,
  multiline,
  autoComplete,
  disabled,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  multiline?: boolean;
  autoComplete?: string;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const borderColor = focused ? FIELD_BORDER_FOCUS : FIELD_BORDER;
  const baseInputClass =
    "w-full bg-transparent pb-3 pt-2 font-inter text-[15px] font-light text-cream placeholder:text-cream/40 focus:outline-none disabled:opacity-60";

  return (
    <label htmlFor={name} className="block">
      <span
        className="block font-inter text-[11px] font-light uppercase tracking-widest"
        style={{ color: LABEL_COLOR }}
      >
        {label}
        {required ? (
          <span aria-hidden style={{ marginLeft: 6, color: CREAM }}>
            *
          </span>
        ) : null}
      </span>
      <div
        className="mt-2 border-b transition-colors"
        style={{ borderColor }}
      >
        {multiline ? (
          <textarea
            id={name}
            name={name}
            rows={4}
            maxLength={3000}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required={required}
            disabled={disabled}
            className={`${baseInputClass} resize-none`}
            style={{ color: CREAM }}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            maxLength={name === "email" ? 254 : name === "phone" ? 40 : 100}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
            className={baseInputClass}
            style={{ color: CREAM }}
          />
        )}
      </div>
    </label>
  );
}
