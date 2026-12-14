"use client";

import { useEffect, useRef, useState } from "react";
import { trackConversion } from "@/lib/analytics";
import {
  CALLBACK_WINDOWS,
  parseAppointmentPrefill,
  TREATMENT_OPTIONS,
  type AppointmentHandoffVia,
  type AppointmentPrefill,
} from "@/lib/agent-handoff";
import { validateInquiry } from "@/lib/inquiry-validation";

const CREAM = "#F5F0E8";
const SAGE_DEEP = "#556649";
const FIELD_BORDER = "rgba(245,240,232,0.45)";
const FIELD_BORDER_FOCUS = "rgba(245,240,232,1)";
const LABEL_COLOR = CREAM;

type Status = "idle" | "submitting" | "sent" | "error";

export default function ContactForm() {
  const sending = useRef(false);
  const mountedAt = useRef<number>(Date.now());

  const [website, setWebsite] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [treatment, setTreatment] = useState("");
  const [callbackWindow, setCallbackWindow] = useState("");
  const [message, setMessage] = useState("");
  const [via, setVia] = useState<AppointmentHandoffVia>("");
  const [showOptional, setShowOptional] = useState(false);
  const [hasPrefillBanner, setHasPrefillBanner] = useState(false);

  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    mountedAt.current = Date.now();

    const applyPrefill = (prefill: AppointmentPrefill, showBanner: boolean) => {
      if (prefill.name) setName(prefill.name);
      if (prefill.phone) setPhone(prefill.phone);
      if (prefill.email) setEmail(prefill.email);
      if (prefill.treatment) setTreatment(prefill.treatment);
      if (prefill.window) {
        setCallbackWindow(prefill.window);
        setShowOptional(true);
      }
      if (prefill.via) {
        setVia(prefill.via);
        if (prefill.window) setShowOptional(true);
      }
      if (showBanner) {
        setHasPrefillBanner(true);
      }
    };

    if (typeof window !== "undefined" && window.location.search) {
      const parsed = parseAppointmentPrefill(window.location.search);
      if (parsed.hasPrefill || parsed.isAgentHandoff) {
        applyPrefill(
          parsed.prefill,
          parsed.isAgentHandoff ||
            parsed.prefilledFields.some((f) => f !== "treatment")
        );
      }
    }

    const onWebMcpPrefill = (event: Event) => {
      const detail = (event as CustomEvent<AppointmentPrefill>).detail;
      if (!detail) return;
      applyPrefill(detail, true);
    };

    window.addEventListener("ldh:webmcp-prefill", onWebMcpPrefill);
    return () => {
      window.removeEventListener("ldh:webmcp-prefill", onWebMcpPrefill);
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    setErrorMsg("");

    const elapsedMs = Math.max(0, Date.now() - mountedAt.current);
    const check = validateInquiry({
      name,
      email,
      phone,
      treatment,
      window: callbackWindow,
      via: via || "human",
      message,
      website,
      elapsedMs,
    });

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
        body: JSON.stringify({
          name: check.data.name,
          email: check.data.email,
          phone: check.data.phone,
          treatment: check.data.treatment,
          window: check.data.window,
          via: check.data.via,
          message: check.data.message,
          website: "",
          elapsedMs,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          detail?: string;
          error?: string;
        };
        throw new Error(
          data.detail || data.error || "Something went wrong. Please try again."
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
        id="appointment-request"
        className="mx-auto max-w-[560px] border px-8 py-12 text-center scroll-mt-[120px]"
        style={{ borderColor: FIELD_BORDER, color: CREAM }}
        role="status"
        aria-live="polite"
      >
        <p
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: LABEL_COLOR }}
        >
          Request received
        </p>
        <p className="mt-5 font-serif-italic text-[28px] leading-[1.2] sm:text-[32px]">
          Thanks &mdash; we&rsquo;ll be in touch.
        </p>
        <p
          className="mx-auto mt-4 max-w-[400px] font-inter text-[14px] font-light leading-[1.7]"
          style={{ color: CREAM }}
        >
          Your visit is not locked onto the calendar yet. Our Westside Bend
          front desk will reach out &mdash; usually within one business day
          (Tue&ndash;Fri, 8:00 AM&ndash;5:00 PM) &mdash; to find an unhurried
          time. For anything urgent, please call (541) 550&#8209;5311.
        </p>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form
      id="appointment-request"
      onSubmit={onSubmit}
      noValidate
      className="mx-auto max-w-[640px] scroll-mt-[120px]"
      aria-describedby={errorMsg ? "contact-error" : "contact-helper"}
    >
      {hasPrefillBanner ? (
        <div
          role="status"
          className="mb-7 border px-5 py-4 font-inter text-[13px] font-light leading-[1.6]"
          style={{
            borderColor: FIELD_BORDER,
            backgroundColor: "rgba(245,240,232,0.08)",
            color: CREAM,
          }}
        >
          Review your visit request below and click{" "}
          <strong className="font-normal">Request Callback</strong> to send.
          Nothing is submitted until you confirm.
        </div>
      ) : null}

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

      <Field
        label="Your Name"
        name="name"
        required
        placeholder="First and last name"
        value={name}
        onChange={setName}
        autoComplete="name"
        disabled={submitting}
      />

      <fieldset className="mt-6">
        <legend
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: LABEL_COLOR }}
        >
          Phone or Email <span aria-hidden>*</span>{" "}
          <span className="ml-1 normal-case tracking-normal opacity-85">
            (share whichever you prefer)
          </span>
        </legend>
        <div className="mt-3 grid gap-5 sm:grid-cols-2 sm:gap-6">
          <Field
            label="Phone"
            name="phone"
            type="tel"
            placeholder="(541) 555-0123"
            value={phone}
            onChange={setPhone}
            autoComplete="tel"
            disabled={submitting}
            compactLabel
          />
          <Field
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            disabled={submitting}
            compactLabel
          />
        </div>
      </fieldset>

      <div className="mt-6">
        <SelectField
          label="Visit or Treatment Interest"
          name="treatment"
          value={treatment}
          onChange={setTreatment}
          disabled={submitting}
          placeholder="Select a visit type (optional)"
          options={TREATMENT_OPTIONS}
        />
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setShowOptional((prev) => !prev)}
          aria-expanded={showOptional}
          aria-controls="optional-scheduling-details"
          className="font-inter text-[12px] font-light tracking-[0.04em] underline underline-offset-4 transition-opacity hover:opacity-80"
          style={{ color: CREAM }}
        >
          {showOptional
            ? "− Hide callback window & scheduling note"
            : "+ Add preferred callback window or a brief note (optional)"}
        </button>

        {showOptional ? (
          <div id="optional-scheduling-details" className="mt-5 space-y-6">
            <SelectField
              label="Preferred Callback Window (optional)"
              name="window"
              value={callbackWindow}
              onChange={setCallbackWindow}
              disabled={submitting}
              placeholder="Any Tuesday–Friday (8:00 AM–5:00 PM)"
              options={CALLBACK_WINDOWS}
            />
            <Field
              label="Brief scheduling note (optional — please omit sensitive medical history)"
              name="message"
              multiline
              placeholder="Best days to reach you, general goals, or whether you'd like a talk-first visit"
              value={message}
              onChange={setMessage}
              disabled={submitting}
            />
          </div>
        ) : null}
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
          {submitting ? "Sending…" : "Request Callback"}
        </button>
        <p
          id="contact-helper"
          className="max-w-[310px] font-inter text-[12px] font-light leading-[1.6]"
          style={{ color: LABEL_COLOR }}
        >
          Our Bend team replies Tue&ndash;Fri to confirm your appointment.
          Please keep clinical medical history for your in-office intake.
        </p>
      </div>
    </form>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: ReadonlyArray<{ value: string; label: string }>;
  placeholder: string;
  disabled?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const borderColor = focused ? FIELD_BORDER_FOCUS : FIELD_BORDER;

  return (
    <label htmlFor={name} className="block">
      <span
        className="block font-inter text-[11px] font-light uppercase tracking-widest"
        style={{ color: LABEL_COLOR }}
      >
        {label}
      </span>
      <div
        className="mt-2 border-b transition-colors"
        style={{ borderColor }}
      >
        <select
          id={name}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          className="w-full bg-transparent pb-3 pt-2 font-inter text-[15px] font-light focus:outline-none disabled:opacity-60"
          style={{ color: CREAM }}
        >
          <option value="" style={{ color: "#1C1A17" }}>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              style={{ color: "#1C1A17" }}
            >
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </label>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  required,
  multiline,
  autoComplete,
  disabled,
  compactLabel,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  multiline?: boolean;
  autoComplete?: string;
  disabled?: boolean;
  compactLabel?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const borderColor = focused ? FIELD_BORDER_FOCUS : FIELD_BORDER;
  const baseInputClass =
    "w-full bg-transparent pb-3 pt-2 font-inter text-[15px] font-light text-cream placeholder:text-cream/45 focus:outline-none disabled:opacity-60";

  return (
    <label htmlFor={name} className="block">
      <span
        className={`block font-inter font-light uppercase tracking-widest ${
          compactLabel ? "text-[10px] opacity-85" : "text-[11px]"
        }`}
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
        className="mt-1.5 border-b transition-colors"
        style={{ borderColor }}
      >
        {multiline ? (
          <textarea
            id={name}
            name={name}
            rows={3}
            maxLength={3000}
            placeholder={placeholder}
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
            placeholder={placeholder}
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
