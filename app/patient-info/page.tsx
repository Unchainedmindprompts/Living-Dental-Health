import type { Metadata } from "next";
import { serviceMetadata } from "@/lib/metadata";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import ComparisonTable from "@/components/ComparisonTable";
import RelatedGuides from "@/components/RelatedGuides";
import { BUSINESS } from "@/lib/business";
import {
  patientInfoFaq as FAQ,
  patientInfoPageSchema,
  serializeJsonLd,
} from "@/lib/schema";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/patient-info",
  "New Patients — Living Dental Health, Bend Oregon",
  "What new patients need to know before a first visit to Living Dental Health, Bend Oregon — scheduling, insurance, financing, and the in-office plan.",
  "/patient-info-hero.webp",
);

const numberClass =
  "font-inter text-[11px] font-light uppercase tracking-widest";
const headingClass =
  "mt-4 font-serif text-[32px] leading-[1.05] text-charcoal sm:text-[44px] md:text-[52px]";
const bodyClass =
  "font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]";
const sectionClass =
  "mx-auto max-w-[1320px] scroll-mt-[120px] px-6 pb-20 sm:pb-24";
const innerClass = "mx-auto max-w-[1100px] border-t pt-12 sm:pt-14";
const ruleStyle = { borderColor: "rgba(28,26,23,0.18)" };
const ctaButtonClass =
  "mt-8 inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-colors";

export default function PatientInfoPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(patientInfoPageSchema),
        }}
      />
      <main
        className="min-h-screen text-charcoal"
        style={{ backgroundColor: "#F5F0E8" }}
      >
        <Nav />
        <div className="h-[100px]" aria-hidden />

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[1320px] px-6 pt-4"
        >
          <ol className="flex items-center gap-2 font-inter text-[11px] font-light uppercase tracking-widest text-warm-gray">
            <li>
              <Link href="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE_LABEL }}>
              /
            </li>
            <li style={{ color: SAGE }}>New Patients</li>
          </ol>
        </nav>

        {/* HERO — the photo has the eyebrow, headline, and supporting copy
            baked into the design on desktop. We render the same H1 + intro
            in the DOM (visible on mobile where the photo is cropped to
            just the patient; hidden on desktop where the image carries it). */}
        <div className="relative">
          <div className="px-6 pt-6 pb-10 text-center lg:hidden">
            <div className="mx-auto w-full max-w-[1320px]">
              <p
                className="font-inter text-[11px] font-light uppercase tracking-widest"
                style={{ color: SAGE }}
              >
                &mdash; new patients &mdash;
              </p>
              <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:text-[56px]">
                We&rsquo;ve been{" "}
                <span className="font-serif-italic">expecting you.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-[560px] font-inter text-[15px] font-light leading-[1.7] text-warm-gray sm:text-[17px]">
                Whether you haven&rsquo;t seen a dentist in two years or
                twenty, you&rsquo;ll be treated with respect, never
                judgment. Here&rsquo;s everything you need to know before
                your first visit.
              </p>
            </div>
          </div>

          <div className="relative h-[320px] w-full overflow-hidden sm:h-[460px] lg:h-[55vh] lg:min-h-[560px] lg:max-h-[760px]">
            <Image
              src="/patient-info-hero.webp"
              alt="A relaxed, smiling new patient in the operatory at Living Dental Health in Bend, Oregon, beside the hero text: We've been expecting you. Whether you haven't seen a dentist in two years or twenty, you'll be treated with respect, never judgment. Here's everything you need to know before your first visit."
              fill
              priority
              sizes="100vw"
              className="object-cover object-right lg:object-center"
            />
          </div>
        </div>

        <div className="h-16 sm:h-20" aria-hidden />

        {/* SECTION 1 — First visit */}
        <section id="first-visit" className={sectionClass}>
          <div className={innerClass} style={ruleStyle}>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className={numberClass} style={{ color: SAGE }}>
                  01 &nbsp;/&nbsp; 05
                </p>
                <h2 className={headingClass}>Your first visit</h2>
              </div>
              <div>
                <div className={`${bodyClass} space-y-5`}>
                  <p>
                    Your initial appointment starts with a conversation. Dr.
                    Engel will review your dental history, discuss any
                    concerns, and explain your options clearly before
                    recommending anything. Occasionally treatment can begin the
                    same day. Complex cases may require a second appointment —
                    we&rsquo;ll always tell you upfront what to expect.
                  </p>
                  <p>Please bring the following to your first visit:</p>
                </div>
                <ul className="mt-5 space-y-3">
                  {[
                    "Any recent dental x-rays from a previous dentist",
                    "A list of current medications",
                    "Your insurance card and any completed forms",
                    "A parent or guardian if the patient is under 18",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 font-inter text-[15px] font-light text-charcoal-soft sm:text-[16px]"
                    >
                      <span
                        aria-hidden
                        className="text-[11px]"
                        style={{ color: SAGE }}
                      >
                        ✦
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <p
                  className="mt-8 p-6 font-inter text-[14px] font-light leading-[1.7] sm:text-[15px]"
                  style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
                >
                  If you have a medical condition such as diabetes, high blood
                  pressure, artificial heart valves or joints, or are on blood
                  thinners or heart medications — please let us know before
                  your appointment. We want to take care of you safely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Scheduling */}
        <section id="scheduling" className={sectionClass}>
          <div className={innerClass} style={ruleStyle}>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className={numberClass} style={{ color: SAGE }}>
                  02 &nbsp;/&nbsp; 05
                </p>
                <h2 className={headingClass}>Scheduling your appointment</h2>
              </div>
              <div>
                <div className={`${bodyClass} space-y-5`}>
                  <p>
                    Call us at (541) 550-5311 and we&rsquo;ll get you in as
                    promptly as possible. If you&rsquo;re in pain or have a
                    dental emergency, every effort will be made to see you the
                    same day.
                  </p>
                  <p>
                    We do our best to stay on schedule and respect your time.
                    Occasionally complex procedures or emergency cases cause
                    delays — we appreciate your patience when that happens.
                  </p>
                </div>
                <dl
                  className="mt-8 max-w-[400px] divide-y border-y font-inter text-[14px] sm:text-[15px]"
                  style={{ borderColor: "rgba(28,26,23,0.14)" }}
                >
                  {[
                    ["Tuesday – Friday", "8:00 AM – 5:00 PM"],
                    ["Mon, Sat, Sun", "Closed"],
                  ].map(([day, hrs]) => (
                    <div
                      key={day}
                      className="flex items-baseline justify-between gap-4 py-3"
                      style={{ borderColor: "rgba(28,26,23,0.14)" }}
                    >
                      <dt className="font-light text-warm-gray">{day}</dt>
                      <dd className="text-charcoal">{hrs}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={BUSINESS.phoneHref}
                  className={ctaButtonClass}
                  style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
                >
                  Call (541) 550&#8209;5311
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — Insurance & financing */}
        <section id="insurance" className={sectionClass}>
          <div className={innerClass} style={ruleStyle}>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className={numberClass} style={{ color: SAGE }}>
                  03 &nbsp;/&nbsp; 05
                </p>
                <h2 className={headingClass}>Insurance &amp; financing</h2>
              </div>
              <div className={`${bodyClass} space-y-5`}>
                <p>
                  We believe everyone deserves access to quality dental care
                  regardless of insurance status. We&rsquo;re in-network with a
                  variety of dental plans and provide the same level of care
                  out-of-network.
                </p>
                <p>
                  We accept most major credit cards — Visa, Mastercard,
                  Discover, and American Express — and offer financing through
                  CareCredit for larger treatment plans. Payment is due at time
                  of service unless other arrangements are made in advance.
                </p>
                <p>
                  Your insurance plan is a benefit provided by your employer.
                  We&rsquo;ll help you understand and maximize whatever coverage
                  you have — and we&rsquo;ll always be upfront about costs
                  before any procedure begins.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — In-office dental plan */}
        <section id="dental-plan" className={sectionClass}>
          <div className={innerClass} style={ruleStyle}>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className={numberClass} style={{ color: SAGE }}>
                  04 &nbsp;/&nbsp; 05
                </p>
                <h2 className={headingClass}>
                  No insurance?{" "}
                  <span className="font-serif-italic">No problem.</span>
                </h2>
              </div>
              <div>
                <div className={`${bodyClass} space-y-5`}>
                  <p>
                    We offer an in-office dental plan designed for patients
                    without traditional insurance. Plans range from basic
                    preventive coverage — cleanings, x-rays, and exams — to
                    more comprehensive options for patients who need frequent
                    care.
                  </p>
                  <p>
                    Call us to learn more about which plan makes sense for you.
                  </p>
                </div>
                <a
                  href={BUSINESS.phoneHref}
                  className={ctaButtonClass}
                  style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
                >
                  Call to learn more
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 — Financial policy */}
        <section id="financial-policy" className={sectionClass}>
          <div className={innerClass} style={ruleStyle}>
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className={numberClass} style={{ color: SAGE }}>
                  05 &nbsp;/&nbsp; 05
                </p>
                <h2 className={headingClass}>Our financial policy</h2>
              </div>
              <div className={`${bodyClass} space-y-5`}>
                <p>
                  We deliver the finest care at the most reasonable cost.
                  Payment is due at time of service unless prior arrangements
                  have been made. We&rsquo;ll send monthly statements and will
                  work with you if questions arise — most of the time a simple
                  phone call clears things up.
                </p>
                <p>
                  If you have insurance, most carriers respond within four to
                  six weeks. Any remaining balance after insurance pays is your
                  responsibility. We can arrange monthly payment plans when
                  needed — just ask before your procedure begins.
                </p>
              </div>
            </div>
          </div>
        </section>

        <ComparisonTable
          id="coverage-options"
          eyebrow="payment & coverage comparison"
          heading="How Bend patients cover"
          headingItalic="preventive & restorative care"
          intro="Whether you carry employer PPO dental insurance, recently moved or retired to Central Oregon without coverage, or are phasing a larger restorative plan, our team reviews every option clearly before treatment begins."
          caption="Comparison of in-network PPO dental insurance, out-of-network PPO benefits, the Living Dental Health In-Office Dental Plan, and CareCredit financing."
          columns={[
            "Coverage Path",
            "How It Works at Living Dental Health",
            "Best Suited For",
          ]}
          rows={[
            [
              "In-Network PPO Insurance",
              "Contracted plan allowances apply; our Bend front desk submits claims and provides pre-treatment estimates",
              "Patients enrolled in one of our participating PPO dental plans",
            ],
            [
              "Out-of-Network PPO Insurance",
              "You can still choose Dr. Engel with most PPO plans; we file claims on your behalf and help verify how your plan reimburses out-of-network care",
              "Patients keeping an employer or retiree PPO who prioritize a single-dentist relationship over insurer-assigned rosters",
            ],
            [
              "Living Dental Health In-Office Plan",
              "Direct membership with our practice covering preventive care (cleanings, exams, routine X-rays) plus options for ongoing care—no deductibles or claim denials",
              "Self-employed Central Oregonians, retirees, and families without traditional dental insurance",
            ],
            [
              "CareCredit Monthly Financing",
              "Spreads larger restorative, cosmetic, implant, or phased reconstruction plans into predictable monthly payments",
              "Implants, crowns, ClearCorrect, or multi-stage care alongside or independent of insurance",
            ],
          ]}
          footnote="Call (541) 550-5311 with your insurance card—or ask about our in-office dental plan—and Samantha and our front-office team will walk through your exact options before your appointment."
        />

        <RelatedGuides
          eyebrow="new patient & insurance guides"
          heading="Helpful guides for"
          headingItalic="new Bend patients"
          guides={[
            {
              title: "New to Bend? PPO Dental Insurance, Out-of-Network Care & Membership Guide",
              href: "/articles/new-to-bend-oregon-dental-insurance-out-of-network-ppo-and-membership-guide",
              summary:
                "Plain-English guide to PPO annual maximums, in-network vs. out-of-network claims, CareCredit, and our in-office dental plan.",
            },
            {
              title: "Understanding Your First Dental Appointment at Living Dental Health",
              href: "/articles/understanding-your-first-dental-appointment-at-living-dental-health",
              summary:
                "What happens during your initial conversation, exam, and 60-minute hygiene visit at 930 SW Yates Dr.",
            },
            {
              title: "How Going Out-of-Network for Dental Care May Save Your Teeth & Wallet",
              href: "/articles/how-going-out-of-network-for-dental-care-may-save-your-teeth-and-wallet",
              summary:
                "Why conservative, unhurried diagnostics often cost less long term than high-volume insurance-driven dentistry.",
            },
            {
              title: "Dental Anxiety in Bend, OR: Gentle Pace & Oral Sedation Guide",
              href: "/articles/dental-anxiety-gentle-dentist-bend-oregon-oral-sedation-guide",
              summary:
                "Returning after years away from the dentist? Here is how we pace first visits with zero lectures or rushing.",
            },
          ]}
        />

        {/* FAQ — visible, mirrors FAQPage schema */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[820px] border-t pt-12 sm:pt-14"
            style={ruleStyle}
          >
            <h2 className="font-serif text-[28px] leading-[1.05] text-charcoal sm:text-[36px]">
              Common <span className="font-serif-italic">questions</span>
            </h2>
            <dl className="mt-8 space-y-8">
              {FAQ.map((item) => (
                <div
                  key={item.q}
                  className="border-b pb-8"
                  style={{ borderColor: "rgba(28,26,23,0.1)" }}
                >
                  <dt className="font-serif-italic text-[20px] leading-snug text-charcoal sm:text-[22px]">
                    {item.q}
                  </dt>
                  <dd className="mt-3 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-[1320px] px-6 pb-24 sm:pb-32">
          <div
            className="mx-auto max-w-[720px] border-t pt-14 text-center sm:pt-16"
            style={ruleStyle}
          >
            <h2 className="font-serif text-[32px] leading-[1.05] text-charcoal sm:text-[44px]">
              Ready to become{" "}
              <span className="font-serif-italic">a patient?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[460px] font-inter text-[15px] font-light leading-[1.7] text-warm-gray sm:text-[16px]">
              New patients are always welcome. Give us a call and we&rsquo;ll
              take it from there.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact?treatment=new-patient#appointment-request"
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-opacity hover:opacity-90"
                style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
              >
                Request a New-Patient Visit
              </Link>
              <a
                href={BUSINESS.phoneHref}
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-colors"
                style={{
                  backgroundColor: "transparent",
                  color: SAGE,
                  boxShadow: `inset 0 0 0 1px ${SAGE}`,
                }}
              >
                Call {BUSINESS.phoneDisplay}
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
