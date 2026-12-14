import CareEvidence from "@/components/CareEvidence";
import ComparisonTable from "@/components/ComparisonTable";
import RelatedGuides from "@/components/RelatedGuides";
import { withCareEvidence } from "@/lib/schema";
import type { Metadata } from "next";
import { serviceMetadata } from "@/lib/metadata";
import Image from "next/image";
import Link from "next/link";
import Nav from "@/components/Nav";
import {
  generalDentistryFaq as FAQ,
  generalDentistryPageSchema,
  serializeJsonLd,
} from "@/lib/schema";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/general-dentistry",
  "General Dentistry in Bend, Oregon | Living Dental Health",
  "Cleanings, exams, fillings, crowns, and bridges in Bend, Oregon. Foundational care from Dr. Andy Engel with in-house digital X-rays and 3D CBCT imaging.",
  "/general-hero.webp",
);

const SERVICES = [
  {
    id: "cleanings",
    heading: "Cleanings & Exams",
    body:
      "A professional cleaning does what brushing and flossing can’t — remove built-up tartar, check for early signs of decay, and give Dr. Engel a chance to catch small problems before they become expensive ones. We recommend visits every six months. Most appointments run about 60 minutes. Digital X-rays and, when needed, in-house 3D CBCT imaging mean we can catch what flat X-rays would miss — without sending you to a separate imaging center.",
    detail: "60 min · digital x-rays + 3D CBCT in-house · ages 12 and up",
  },
  {
    id: "fillings",
    heading: "Dental Fillings",
    body:
      "When decay happens, tooth-colored composite fillings restore the tooth to full function without the silver. They bond directly to the tooth structure, look natural, and are completed in a single visit.",
    detail: "tooth-colored composite · single visit · no metal",
  },
  {
    id: "crowns",
    heading: "Dental Crowns",
    body:
      "A crown fully covers a damaged or weakened tooth, restoring its shape, strength, and appearance. Dr. Engel uses crowns to protect teeth after root canals, repair cracked teeth, or anchor a dental bridge. Custom-fitted and natural looking.",
    detail:
      "porcelain or ceramic · custom fitted · protects and restores",
  },
  {
    id: "bridges",
    heading: "Dental Bridges",
    body:
      "A bridge fills the gap left by a missing tooth using the surrounding teeth as anchors. It restores your bite, prevents neighboring teeth from shifting, and looks completely natural. A reliable, non-surgical option for tooth replacement.",
    detail:
      "fixed restoration · natural appearance · prevents shifting",
  },
  {
    id: "dentures",
    heading: "Dentures",
    body:
      "Whether you need a full or partial denture, Dr. Engel custom fits every appliance to your mouth for comfort and function. We also work with implant-supported dentures for patients who want a more permanent solution.",
    detail:
      "full and partial · implant-supported options · custom fitted",
  },
];

export default function GeneralDentistryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(withCareEvidence(generalDentistryPageSchema, "general")),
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
              <Link
                href="/"
                className="transition-colors hover:text-charcoal"
              >
                Home
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE_LABEL }}>
              /
            </li>
            <li style={{ color: SAGE }}>General Dentistry</li>
          </ol>
        </nav>

        {/* HERO — headline overlaid on the photo's negative space (desktop),
            stacked above the photo (mobile). Single H1, repositioned by CSS. */}
        <div className="relative">
          <div className="px-6 pt-6 pb-10 text-center lg:absolute lg:inset-0 lg:z-10 lg:flex lg:items-center lg:py-0 lg:text-left">
            <div className="mx-auto w-full max-w-[1320px] lg:px-6">
              <div className="lg:max-w-[540px]">
                <p
                  className="font-inter text-[11px] font-light uppercase tracking-widest"
                  style={{ color: SAGE }}
                >
                  &mdash; general dentistry &mdash;
                </p>
                <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:text-[56px] lg:text-[54px]">
                  General Dentistry in Bend, Oregon
                </h1>
                <p className="mt-4 font-serif-italic text-[22px] text-charcoal-soft">Your foundation for a healthy life.</p>
                <p className="mx-auto mt-5 max-w-[560px] font-inter text-[15px] font-light leading-[1.7] text-charcoal-soft sm:text-[17px] lg:mx-0 lg:max-w-[440px]">
                  Most dental problems are preventable. We see patients every
                  six months not because it&rsquo;s routine &mdash; because it
                  works. 28 years of Bend smiles started with a cleaning.
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-[380px] w-full overflow-hidden sm:h-[460px] lg:h-[55vh] lg:min-h-[560px] lg:max-h-[760px]">
            <Image
              src="/general-hero.webp"
              alt="A dental team member welcoming a patient at Living Dental Health in Bend, Oregon"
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

        {/* INTRO */}
        <section className="mx-auto max-w-[1320px] px-6 pb-16 sm:pb-20">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <p className="font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              At Living Dental Health, general dentistry is the foundation of
              everything we do. Dr. Engel takes the time to understand your
              full oral health picture before recommending any treatment. No
              upselling, no unnecessary procedures. Just honest, thorough
              care for patients 12 and up.
            </p>
          </div>
        </section>

        {/* SERVICE SECTIONS — 2-up mocha panel grid */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div className="mx-auto grid max-w-[1100px] gap-4 sm:gap-6 md:grid-cols-2">
            {SERVICES.map((s, i) => (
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
                  0{i + 1} &nbsp;/&nbsp; 05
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

        {/* SECONDARY IMAGE */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div className="relative h-[360px] w-full overflow-hidden rounded-xl bg-cream-deep">
            <Image
              src="/general-secondary.webp"
              alt="Friends laughing together outside, enjoying healthy active lives in Central Oregon"
              fill
              sizes="(min-width: 1320px) 1320px, 100vw"
              className="object-cover object-[72%_center] sm:object-center"
            />
          </div>
        </section>

        <ComparisonTable
          id="restorative-comparison"
          eyebrow="restorative decision guide"
          heading="Fillings vs. dental crowns vs."
          headingItalic="bridges & implants"
          intro="When a tooth in Bend is decayed, cracked, or missing, Dr. Engel recommends the most conservative restoration that will hold up under everyday chewing forces."
          caption="Comparison of tooth-colored composite fillings, full-coverage porcelain crowns, fixed dental bridges, and single dental implants at Living Dental Health."
          columns={[
            "Clinical Question",
            "Composite Filling",
            "Porcelain Dental Crown",
            "Fixed Dental Bridge",
            "Single Dental Implant",
          ]}
          rows={[
            [
              "When Dr. Engel recommends it",
              "Small-to-moderate cavity or minor chip with strong surrounding enamel walls",
              "Cracked tooth, failing large silver/composite filling, severe wear, or protection after a root canal",
              "One or two missing teeth when neighboring anchor teeth already benefit from full crowns",
              "Missing or non-restorable tooth when preserving healthy adjacent teeth and jawbone is a priority",
            ],
            [
              "Natural root status",
              "Healthy natural root preserved",
              "Natural root preserved (endodontic referral coordinated first if nerve is infected)",
              "Missing tooth bridged across crowned adjacent roots",
              "Titanium implant replaces the missing root in the jawbone",
            ],
            [
              "Effect on neighboring teeth",
              "None",
              "None — covers only the weakened tooth",
              "Adjacent supporting teeth are shaped to receive anchor crowns",
              "None — neighboring healthy teeth remain untouched",
            ],
            [
              "Typical appointment timeline",
              "Single visit",
              "Preparation & custom digital/shade design, followed by final crown seating",
              "Preparation, custom bridge fabrication, and final cementation",
              "3D CBCT guided placement, bone integration healing phase, then custom abutment & crown",
            ],
          ]}
          footnote="Living Dental Health does not perform root canals in-house; when a cracked or deeply decayed tooth needs endodontic care first, we refer to a trusted Bend endodontist and place your custom porcelain crown here afterward."
        />

        <RelatedGuides
          eyebrow="preventive & restorative guides"
          heading="Bend patient guides on"
          headingItalic="cleanings, crowns & tooth care"
          guides={[
            {
              title: "Worn-Down or Cracked Teeth in Bend: Crowns, Veneers, or Reconstruction?",
              href: "/articles/worn-down-cracked-teeth-bend-oregon-crowns-veneers-or-bite-reconstruction",
              summary:
                "When a cracked molar or worn front tooth needs a custom nightguard, a full-coverage porcelain crown, or broader bite care.",
            },
            {
              title: "Not All Dental Cleanings Are the Same: Prophy vs. Perio Maintenance",
              href: "/articles/not-all-dental-cleanings-are-the-same-understanding-the-difference-between-prophy-and-perio-cleanings",
              summary:
                "What happens during our 60-minute hygiene visits and why routine cleanings differ from periodontal gum therapy.",
            },
            {
              title: "Dental Implant vs. Bridge: Which Is Right for a Missing Tooth?",
              href: "/articles/dental-implants-vs-dental-bridges-filling-the-gap-in-your-smile",
              summary:
                "How to weigh neighboring tooth health, bone support, healing time, and itemized treatment estimates.",
            },
            {
              title: "New to Bend? PPO Dental Insurance, Out-of-Network Care & Membership Guide",
              href: "/articles/new-to-bend-oregon-dental-insurance-out-of-network-ppo-and-membership-guide",
              summary:
                "How PPO dental benefits, CareCredit, and our in-office dental plan work for Central Oregon families and retirees.",
            },
          ]}
        />

        {/* FAQ — visible, mirrors FAQPage schema */}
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

        <CareEvidence kind="general" awards={false} />

        {/* CTA */}
        <section className="mx-auto max-w-[1320px] px-6 pb-24 sm:pb-32">
          <div
            className="mx-auto max-w-[720px] border-t pt-14 text-center sm:pt-16"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[32px] leading-[1.05] text-charcoal sm:text-[44px]">
              Ready to{" "}
              <span className="font-serif-italic">get started?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[480px] font-inter text-[15px] font-light leading-[1.7] text-warm-gray sm:text-[16px]">
              New patients ages 12 and up are welcome. Request a callback
              online anytime or give our Westside Bend office a call.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact?treatment=cleaning-exam#appointment-request"
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-opacity hover:opacity-90"
                style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
              >
                Request a Cleaning or Exam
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
