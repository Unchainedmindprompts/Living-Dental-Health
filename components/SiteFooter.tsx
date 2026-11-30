import Link from "next/link";
import { BUSINESS } from "@/lib/business";

export function LeafToothMark({
  color = "var(--sage)",
  size = 22,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M11 2c2.5 0 4.5 2 4.5 4.5 0 2-1 3.5-1 5.5 0 1.6.6 3 .6 4.5 0 1.4-.9 2.5-1.9 2.5-1 0-1.7-1.1-2.2-2.5-.5 1.4-1.2 2.5-2.2 2.5-1 0-1.9-1.1-1.9-2.5 0-1.5.6-2.9.6-4.5 0-2-1-3.5-1-5.5C6.5 4 8.5 2 11 2Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M11 7c1 1.5 1 3 0 4.5"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

const TREATMENT_LINKS: { label: string; href: string }[] = [
  { label: "Dental Implants", href: "/dental-implants" },
  { label: "Full Mouth Reconstruction", href: "/full-mouth-reconstruction" },
  { label: "Cosmetic Dentistry", href: "/cosmetic-dentistry" },
  { label: "ClearCorrect Aligners", href: "/clear-correct-braces" },
  { label: "General Dentistry & Crowns", href: "/general-dentistry" },
  { label: "Sedation Dentistry", href: "/sedation-dentistry" },
  { label: "Implants & Oral Surgery", href: "/implants-surgery" },
];

const PRACTICE_LINKS: { label: string; href: string }[] = [
  { label: "Meet Dr. Engel", href: "/about" },
  { label: "The Team", href: "/team" },
  { label: "Smile Gallery", href: "/before-and-after" },
  { label: "New Patients & Insurance", href: "/patient-info" },
  { label: "Patient Guides", href: "/articles" },
  { label: "Contact", href: "/contact" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-[#1C1A17] text-cream-soft">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:gap-12 sm:px-6 sm:py-20 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1.15fr_0.95fr]">
        <div>
          <div className="flex items-center gap-3">
            <LeafToothMark color="var(--sage-soft)" />
            <span className="font-serif text-[28px] leading-none">
              {BUSINESS.name}
            </span>
          </div>
          <p className="mt-5 max-w-[320px] font-serif-italic text-[18px] text-cream-soft/80">
            {BUSINESS.taglineShort}
          </p>
          <p className="mt-3 max-w-[320px] font-inter text-[13px] font-light leading-relaxed text-cream-soft/65">
            {BUSINESS.areaServedSummary}
          </p>
        </div>

        <div>
          <p className="eyebrow mb-4 text-sage-soft">Visit &amp; Hours</p>
          <ul className="space-y-2 text-[14px] text-cream-soft/85">
            <li>{BUSINESS.address.streetAddress}</li>
            <li>{BUSINESS.address.cityStateZip}</li>
            <li>
              <a className="sweep" href={BUSINESS.phoneHref}>
                {BUSINESS.phoneDisplay}
              </a>
            </li>
            <li>
              <a className="sweep" href={BUSINESS.emailHref}>
                {BUSINESS.email}
              </a>
            </li>
            <li className="pt-2 text-cream-soft/75">{BUSINESS.hours.summary}</li>
            <li className="text-cream-soft/65">{BUSINESS.hours.closedSummary}</li>
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4 text-sage-soft">Treatments</p>
          <ul className="space-y-2 text-[14px] text-cream-soft/85">
            {TREATMENT_LINKS.map((item) => (
              <li key={item.href}>
                <Link className="sweep" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4 text-sage-soft">Practice</p>
          <ul className="space-y-2 text-[14px] text-cream-soft/85">
            {PRACTICE_LINKS.map((item) => (
              <li key={item.href}>
                <Link className="sweep" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream-soft/15">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-3 px-6 py-6 text-[12px] text-cream-soft/65 md:flex-row md:items-center">
          <p>
            © 2026 {BUSINESS.legalName} · Practice NPI {BUSINESS.npi}
          </p>
          <p>
            Website by{" "}
            <a
              href="https://www.kodecite.com"
              target="_blank"
              rel="noopener noreferrer"
              className="sweep"
            >
              Kodecite
            </a>
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="sweep">
              Privacy
            </Link>
            <Link href="/accessibility" className="sweep">
              Accessibility
            </Link>
            <Link href="/privacy" className="sweep">
              HIPAA Notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
