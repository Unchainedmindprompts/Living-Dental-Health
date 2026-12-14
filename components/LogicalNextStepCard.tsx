import Link from "next/link";
import {
  buildTreatmentContactHref,
  type TreatmentSlug,
} from "@/lib/agent-handoff";
import { BUSINESS } from "@/lib/business";

const SAGE = "#556649";

export interface LogicalNextStepCardProps {
  treatment?: TreatmentSlug;
  eyebrow?: string;
  heading?: string;
  headingItalic?: string;
  body?: string;
  primaryLabel?: string;
  maxWidthClass?: string;
}

const DEFAULT_COPY: Record<
  TreatmentSlug,
  {
    eyebrow: string;
    heading: string;
    headingItalic: string;
    body: string;
    primaryLabel: string;
  }
> = {
  "sedation-meet-and-greet": {
    eyebrow: "a calm, zero-pressure first step",
    heading: "Start with a 15-minute",
    headingItalic: "talk-only meet & greet.",
    body: "No exam chair, no dental instruments, and zero judgment — even if it has been years since your last visit. Sit down with Dr. Andy Engel at our Westside Bend studio to talk through what would help you feel comfortable.",
    primaryLabel: "Request a 15-Minute Meet & Greet",
  },
  "dental-implants": {
    eyebrow: "one dentist · under one roof in bend",
    heading: "Plan your implant with",
    headingItalic: "in-house 3D CBCT clarity.",
    body: "Meet Dr. Andy Engel at 930 SW Yates Dr to review your tooth, capture 3D cone-beam imaging if appropriate, and receive a transparent, itemized treatment timeline.",
    primaryLabel: "Request an Implant Consultation",
  },
  "crowns-reconstruction": {
    eyebrow: "protect your teeth & bite",
    heading: "Talk through your tooth",
    headingItalic: "or bite options.",
    body: "Whether you are dealing with a cracked molar, worn front teeth, or an aging restoration, Dr. Engel takes an unhurried look at how your whole bite fits together before recommending next steps.",
    primaryLabel: "Request a Visit or Callback",
  },
  "cosmetic-aligners": {
    eyebrow: "natural cosmetic & aligner planning",
    heading: "Explore what is realistic",
    headingItalic: "for your smile.",
    body: "Sit down with Dr. Andy Engel to compare ClearCorrect clear aligners, conservative bonding, whitening, or porcelain veneers — with honest guidance and no sales script.",
    primaryLabel: "Request a Smile Consultation",
  },
  "oral-surgery-extraction": {
    eyebrow: "gentle surgical evaluation",
    heading: "Have Dr. Engel take",
    headingItalic: "a calm, careful look.",
    body: "Start with an individual exam and in-house imaging when needed so Dr. Engel can explain whether saving the tooth, gentle in-office removal, or specialist referral is right for you.",
    primaryLabel: "Request an Evaluation or Callback",
  },
  "new-patient": {
    eyebrow: "welcoming patients ages 12+ in bend",
    heading: "Ready for a calmer",
    headingItalic: "dental home?",
    body: "One dentist who knows you by name, 60-minute hygiene visits, and straightforward answers on PPO benefits, CareCredit, or our In-Office Dental Plan.",
    primaryLabel: "Request a Visit or Callback",
  },
  "cleaning-exam": {
    eyebrow: "unhurried preventive care in westside bend",
    heading: "Schedule your 60-minute",
    headingItalic: "cleaning & exam.",
    body: "New and returning patients ages 12 and up are welcome at 930 SW Yates Dr. Request a callback online anytime, or call our Bend front desk Tuesday through Friday.",
    primaryLabel: "Request a Visit or Callback",
  },
  "general-question": {
    eyebrow: "questions welcome",
    heading: "Ask our Bend team",
    headingItalic: "or request a callback.",
    body: "Not sure which visit type fits? Send a quick callback request online anytime or call our Westside Bend office during Tuesday–Friday hours.",
    primaryLabel: "Request a Visit or Callback",
  },
};

export default function LogicalNextStepCard({
  treatment = "cleaning-exam",
  eyebrow,
  heading,
  headingItalic,
  body,
  primaryLabel,
  maxWidthClass = "max-w-[760px]",
}: LogicalNextStepCardProps) {
  const preset = DEFAULT_COPY[treatment];

  return (
    <section className={`mx-auto ${maxWidthClass} px-6 pb-20 sm:pb-24`}>
      <div
        className="rounded-xl px-7 py-10 text-center sm:px-12 sm:py-14"
        style={{
          backgroundColor: "#EAE0CF",
          border: "1px solid rgba(28,26,23,0.12)",
        }}
      >
        <p
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: SAGE }}
        >
          &mdash; {eyebrow ?? preset.eyebrow} &mdash;
        </p>
        <h2 className="mt-4 font-serif text-[28px] leading-[1.08] text-charcoal sm:text-[38px]">
          {heading ?? preset.heading}{" "}
          <span className="font-serif-italic">
            {headingItalic ?? preset.headingItalic}
          </span>
        </h2>
        <p className="mx-auto mt-4 max-w-[540px] font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
          {body ?? preset.body}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href={buildTreatmentContactHref(treatment)}
            className="inline-flex items-center justify-center rounded-full px-7 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
            style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
          >
            {primaryLabel ?? preset.primaryLabel}
          </Link>
          <a
            href={BUSINESS.phoneHref}
            className="inline-flex items-center justify-center rounded-full px-7 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] transition-colors hover:bg-cream"
            style={{
              backgroundColor: "transparent",
              color: SAGE,
              boxShadow: `inset 0 0 0 1px ${SAGE}`,
            }}
          >
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>

        <p className="mt-5 font-inter text-[12px] font-light text-warm-gray">
          {BUSINESS.address.streetAddress}, {BUSINESS.address.addressLocality} ·{" "}
          {BUSINESS.hours.summary} · Online callback requests welcome 24/7
        </p>
      </div>
    </section>
  );
}
