import type { Metadata } from "next";
import { serviceMetadata } from "@/lib/metadata";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import ComparisonTable from "@/components/ComparisonTable";
import RelatedGuides from "@/components/RelatedGuides";
import {
  sedationDentistryFaq as FAQ,
  sedationDentistryPageSchema,
  serializeJsonLd,
} from "@/lib/schema";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/sedation-dentistry",
  "Sedation Dentistry in Bend, Oregon | Living Dental Health",
  "Mild oral Halcion sedation for anxious patients and oral surgery in Bend, Oregon. A calm pace, individual assessment, and a clear recovery plan.",
  "/sedation-hero.webp",
);

// Live phase copy. Andy's personal voice can be woven into these blocks later.
const PHASES = [
  {
    id: "halcion",
    heading: "Halcion: Mild Oral Sedation",
    body:
      "Halcion is the brand name for triazolam — a mild oral sedative taken as a single pill before your appointment. You arrive at the office already deeply relaxed. Unlike IV sedation or general anesthesia, you stay conscious and responsive throughout the visit. It's a gentle option for patients who would benefit from taking the edge off.",
    detail:
      "oral pill · taken before the visit · mild · conscious sedation",
  },
  {
    id: "experience",
    heading: "A Genuinely Nice Experience",
    body:
      "Halcion is genuinely nice — that's how Dr. Engel describes it. You feel relaxed, time softens, and the appointment passes quickly. In fact, many patients become so relaxed they end up taking a cozy nap in the chair. You're aware enough to respond if needed; calm enough that the visit doesn't feel like one.",
    detail:
      "deeply relaxed · light sleep is common · awake and responsive",
  },
  {
    id: "calm-pace",
    heading: "Gentle, Never Rushed",
    body:
      "Sedation isn't our default — it's one tool. Most patients don't actually need a sedative. What they need is a dentist who doesn't make them feel rushed, a team that doesn't judge, and an office that's quiet rather than clinical. The work itself moves efficiently — Dr. Engel doesn't waste your time — but it never feels rushed because the focus is on you, not the clock.",
    detail:
      "efficient but gentle · no judgment · sedation only when it makes sense",
  },
  {
    id: "twenty-four-hours",
    heading: "Plan for a Supported Recovery",
    body:
      "Recovery varies. Arrange for a responsible adult to drive you to and from your appointment and stay with you afterward as directed. Dr. Engel will explain when to take any prescribed medication and when it is appropriate to resume driving and other activities.",
    detail:
      "individual recovery plan · supervision · ride home required",
  },
];

const CONCERNS = [
  "I get anxious just thinking about the dentist",
  "I've been putting off care I know I need",
  "Past dental experiences were painful or rushed",
  "I'm scheduled for oral surgery",
  "I have a strong gag reflex",
  "It's hard for me to sit still for long procedures",
  "I want a calmer experience but I'm not sure I need sedation",
  "I don't want to be 'out' for hours",
];

export default function SedationDentistryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(sedationDentistryPageSchema),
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
            <li style={{ color: SAGE }}>Sedation Dentistry</li>
          </ol>
        </nav>

        {/* HERO */}
        <div className="relative">
          <div className="px-6 pt-6 pb-10 text-center lg:absolute lg:inset-0 lg:z-10 lg:flex lg:items-center lg:py-0 lg:text-left">
            <div className="mx-auto w-full max-w-[1320px] lg:px-6">
              <div className="lg:max-w-[560px]">
                <p
                  className="font-inter text-[11px] font-light uppercase tracking-widest"
                  style={{ color: SAGE }}
                >
                  &mdash; sedation &amp; comfort &mdash;
                </p>
                <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:text-[56px] lg:text-[54px]">
                  Sedation Dentistry in Bend, Oregon
                </h1>
                <p className="mt-4 font-serif-italic text-[22px] text-charcoal-soft">A calmer way through.</p>
                <p className="mx-auto mt-5 max-w-[560px] font-inter text-[15px] font-light leading-[1.7] text-charcoal-soft sm:text-[17px] lg:mx-0 lg:max-w-[460px]">
                  Mild oral sedation with Halcion, used selectively, alongside
                  a calm and unhurried approach that&rsquo;s standard at
                  Living Dental Health. We plan your care, transportation, and
                  recovery instructions around your individual needs.
                </p>
                <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row lg:justify-start">
                  <Link
                    href="/contact?treatment=sedation-meet-and-greet#appointment-request"
                    className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.22em] transition-opacity hover:opacity-90"
                    style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
                  >
                    Request a 15-Minute Meet &amp; Greet
                  </Link>
                  <a
                    href="tel:+15415505311"
                    className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.22em] transition-colors"
                    style={{
                      backgroundColor: "rgba(245,240,232,0.88)",
                      color: SAGE,
                      boxShadow: `inset 0 0 0 1px ${SAGE}`,
                    }}
                  >
                    Call (541) 550&#8209;5311
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="relative h-[380px] w-full overflow-hidden sm:h-[460px] lg:h-[55vh] lg:min-h-[560px] lg:max-h-[760px]">
            <Image
              src="/sedation-hero.webp"
              alt="Dr. Andy Engel and a Living Dental Health team member putting a relaxed patient at ease in Bend, Oregon"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[74%_center] lg:object-center"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden lg:block"
              style={{
                background:
                  "linear-gradient(to right, rgba(245,240,232,0.94) 0%, rgba(245,240,232,0.74) 32%, rgba(245,240,232,0) 58%)",
              }}
            />
          </div>
        </div>

        {/* INTRO — the "calm pace first" philosophy */}
        <section className="mx-auto max-w-[1320px] px-6 pb-16 sm:pb-20">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <p className="font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              Dental anxiety is real. So is the relief of finding a practice
              that actually slows down. At Living Dental Health, sedation
              isn&rsquo;t a default &mdash; it&rsquo;s one tool we offer when
              it makes sense. For many patients, what genuinely helps is a
              calm pace, a team that doesn&rsquo;t make you feel rushed or
              judged, and a dentist who explains what&rsquo;s happening
              before it happens. When something more is helpful, Dr. Engel
              uses Halcion, a mild oral sedative he describes as
              &ldquo;genuinely nice.&rdquo;
            </p>
          </div>
        </section>

        {/* PHASES — 2-up mocha panel grid */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div className="mx-auto grid max-w-[1100px] gap-4 sm:gap-6 md:grid-cols-2">
            {PHASES.map((s, i) => (
              <article
                key={s.id}
                id={s.id}
                className="rounded-xl px-6 py-8 scroll-mt-[120px] sm:px-8 sm:py-10"
                style={{ backgroundColor: "#EAE0CF" }}
              >
                <p
                  className="font-inter text-[11px] font-light uppercase tracking-widest"
                  style={{ color: SAGE }}
                >
                  0{i + 1} &nbsp;/&nbsp; 0{PHASES.length}
                </p>
                <h2 className="mt-3 font-serif text-[26px] leading-[1.1] text-charcoal sm:text-[30px] md:text-[34px]">
                  {s.heading}
                </h2>
                <p className="mt-4 font-inter text-[14px] font-light leading-[1.7] text-charcoal-soft sm:text-[15px]">
                  {s.body}
                </p>
                <p className="mt-5 font-inter text-[12px] font-light uppercase tracking-[0.18em] text-warm-gray sm:text-[13px]">
                  {s.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* COMMON CONCERNS */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[1100px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[32px] leading-[1.05] text-charcoal sm:text-[44px]">
              If any of this sounds{" "}
              <span className="font-serif-italic">like you</span>
            </h2>
            <ul className="mt-8 grid gap-x-12 gap-y-4 sm:grid-cols-2">
              {CONCERNS.map((c) => (
                <li
                  key={c}
                  className="flex items-baseline gap-3 border-b pb-4 font-inter text-[15px] font-light text-charcoal-soft sm:text-[16px]"
                  style={{ borderColor: "rgba(28,26,23,0.1)" }}
                >
                  <span
                    aria-hidden
                    className="text-[12px]"
                    style={{ color: SAGE }}
                  >
                    ✦
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TRUST BLOCK — no rush, no judgment */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[860px] p-10 text-center sm:p-16"
            style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
          >
            <h2 className="font-serif text-[36px] leading-[1.05] sm:text-[52px]">
              No rush.{" "}
              <span className="font-serif-italic">No judgment.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-[620px] font-inter text-[15px] font-light leading-[1.75] sm:text-[16px]">
              If it&rsquo;s been years since your last visit, or if past
              dental work was rough on you, you&rsquo;re welcome here. We even
              offer a complimentary 15-minute talk-only meet-and-greet with
              Dr. Engel &mdash; no exam chair, no dental instruments &mdash; so
              you can visit our Westside Bend office, share what you&rsquo;ve
              been through, and decide at your own pace what would help you
              feel comfortable.
            </p>
          </div>
        </section>

        {/* RELATED — bridge to oral surgery / implants */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[28px] leading-[1.05] text-charcoal sm:text-[36px]">
              Coming in for{" "}
              <span className="font-serif-italic">oral surgery?</span>
            </h2>
            <p className="mt-6 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              Halcion is a common addition to oral surgery procedures at
              Living Dental Health &mdash; wisdom teeth removal, dental
              implants, tissue and bone grafting. Dr. Engel will discuss
              whether sedation is appropriate during your consultation and
              what to expect on the day of surgery.{" "}
              <Link
                href="/implants-surgery"
                className="underline underline-offset-4 transition-opacity hover:opacity-70"
                style={{ color: SAGE }}
              >
                Implants &amp; surgery details →
              </Link>
            </p>
          </div>
        </section>

        <ComparisonTable
          id="comfort-options-comparison"
          eyebrow="comfort & sedation comparison"
          heading="Matching comfort options to"
          headingItalic="your level of anxiety"
          intro="Most nervous patients in Bend discover that an unhurried appointment and gentle local anesthesia are enough—while others sleep much better knowing mild oral Halcion sedation is available."
          caption="Comparison of unhurried chairside care with local anesthesia, mild oral Halcion conscious sedation, and outside specialist referral for IV sedation or general anesthesia."
          columns={[
            "What to Expect",
            "Unrushed Pace + Gentle Local Anesthesia",
            "Mild Oral Sedation (Halcion / Triazolam)",
            "IV Sedation or General Anesthesia (Referred Out)",
          ]}
          rows={[
            [
              "Provided in-house at Living Dental Health?",
              "Yes — standard at every hygiene, restorative, and surgical visit",
              "Yes — prescribed selectively by Dr. Engel after reviewing your medical history",
              "No — referred to a trusted Bend oral surgeon or dental anesthesiologist when appropriate",
            ],
            [
              "Level of awareness",
              "Fully awake, calm, and in complete control with pause signals anytime",
              "Conscious and responsive, yet deeply relaxed (light chairside sleep is common)",
              "Deep IV sedation or full unconsciousness with specialized anesthesia monitoring",
            ],
            [
              "Driving & recovery after your visit",
              "Drive yourself home and return to normal Bend activities once numbness fades",
              "Adult driver required to and from 930 SW Yates Dr; rest at home for the remainder of the day",
              "Escort, fasting, and surgical-center recovery protocols managed by the specialist",
            ],
            [
              "Best fit for (ages 12+)",
              "Routine 60-minute cleanings, talk-first consults, fillings, crowns, and mild apprehension",
              "Moderate dental anxiety, strong gag reflex, past rough experiences, or longer implant/surgical visits",
              "Severe medical phobia, complex hospital-grade cases, or patients who require being completely asleep",
            ],
          ]}
          footnote="Safety comes first: bring a complete list of current medications and supplements to your consultation so Dr. Engel can verify whether Halcion (triazolam) is safe and appropriate for you."
        />

        <RelatedGuides
          eyebrow="dental anxiety patient guides"
          heading="Judgment-free reading for"
          headingItalic="nervous patients"
          guides={[
            {
              title: "Dental Anxiety in Bend, OR: Gentle Pace, First Visits & Oral Sedation Guide",
              href: "/articles/dental-anxiety-gentle-dentist-bend-oregon-oral-sedation-guide",
              summary:
                "What happens at a talk-first visit if you have avoided the dentist for years—and how 60-minute hygiene visits and Halcion work.",
            },
            {
              title: "Dental Anxiety and Sedation Options at Living Dental Health",
              href: "/articles/dental-anxiety-and-sedation-options",
              summary:
                "How chairside communication, thorough numbing, and mild oral sedation work together—plus safety and driver planning.",
            },
            {
              title: "Hate the Dentist? Get Connected to a Bend Team That Listens",
              href: "/articles/hate-the-dentist-have-dental-anxiety-get-connected-to-a-dentist-who-cares",
              summary:
                "Practical ways to regain control over dental appointments without feeling lectured or rushed.",
            },
          ]}
        />

        {/* FAQ */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[820px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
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
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[32px] leading-[1.05] text-charcoal sm:text-[44px]">
              Let&rsquo;s{" "}
              <span className="font-serif-italic">make a plan.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[500px] font-inter text-[15px] font-light leading-[1.7] text-warm-gray sm:text-[16px]">
              Request a complimentary 15-minute talk-only meet-and-greet or a
              calm consultation online, or call our Bend team directly. Whether
              you want mild oral sedation, an unhurried pace, or someone
              who&rsquo;ll listen first &mdash; you&rsquo;re welcome here.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact?treatment=sedation-meet-and-greet#appointment-request"
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-opacity hover:opacity-90"
                style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
              >
                Request a 15-Minute Meet &amp; Greet
              </Link>
              <a
                href="tel:+15415505311"
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-colors"
                style={{
                  backgroundColor: "transparent",
                  color: SAGE,
                  boxShadow: `inset 0 0 0 1px ${SAGE}`,
                }}
              >
                Call (541) 550&#8209;5311
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
