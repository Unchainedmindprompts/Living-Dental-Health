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
  fullMouthReconstructionFaq as FAQ,
  fullMouthReconstructionPageSchema,
  serializeJsonLd,
} from "@/lib/schema";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/full-mouth-reconstruction",
  "Full Mouth Reconstruction in Bend, Oregon | Living Dental Health",
  "Full mouth reconstruction in Bend, Oregon with Dr. Andy Engel. Over 1,000 CE hours and precision planning that protects your bite, jaw, and oral health.",
  "/fmr-hero.webp",
);

// Live phase copy. Andy's personal voice can be woven into these blocks later.
const PHASES = [
  {
    id: "diagnosis",
    heading: "Comprehensive Diagnosis",
    body:
      "Every reconstruction begins long before any treatment. Dr. Engel performs a complete evaluation of every tooth, the surrounding bone, the gums, and — critically — the bite. Diagnosis is supported by in-house CBCT 3D imaging — a cone-beam CT scan that produces a true three-dimensional model of the teeth, jaw, and bone, well beyond what a flat panoramic X-ray can show. He maps how the upper and lower teeth meet, where wear patterns came from, and what the rebuild needs to do for the mouth to function properly again.",
    detail:
      "full mouth evaluation · bite analysis · in-house CBCT 3D imaging · written treatment plan",
  },
  {
    id: "planning",
    heading: "Precision Planning",
    body:
      "This is where reconstruction succeeds or fails. Andy maps the final result first — the exact bite, the tooth proportions, the muscle and joint relationships — and reverse-engineers the work from there. A reconstruction without this step is a series of procedures hoping to add up. With it, every implant, crown, and graft has a single coordinated target.",
    detail:
      "reverse-engineered from the bite · coordinated multi-procedure plan · written and reviewed with you",
  },
  {
    id: "implants-grafting",
    heading: "Implants & Grafting",
    body:
      "For patients missing teeth or with bone loss, structural work comes first. Dr. Engel places implants and performs bone and tissue grafting in-house — work that many practices refer out. Implant placement starts with an in-house 3D CBCT scan that maps the jaw and surrounding bone in true three dimensions. From that scan, Dr. Engel designs a custom surgical guide and prints it on the office's 3D printer. Designed by him, made by him, placed by him — no guesswork on where the implant lands in the bone. Keeping every step under one roof means the same dentist who planned the rebuild executes the foundation.",
    detail:
      "dental implants · bone & tissue grafting · CBCT-guided · in-house 3D-printed surgical guides",
  },
  {
    id: "crowns-veneers",
    heading: "Crowns & Veneers",
    body:
      "Once the foundation is set, the visible smile is rebuilt with crowns and veneers designed to match the planned bite and your facial proportions. Dr. Engel designs each piece to function correctly first, look right second — the order matters, and getting the order wrong is how patients end up with cosmetic work that breaks down within a few years. For especially demanding shade work, custom shade matching can be arranged directly with the lab technician fabricating the porcelain, so the final color and translucency match your existing teeth.",
    detail:
      "porcelain crowns · veneers · designed to the planned bite · custom shade matching",
  },
  {
    id: "bite-calibration",
    heading: "Bite Calibration",
    body:
      "This is the step that separates a real reconstruction from cosmetic dentistry that looks good for a year and causes problems for a decade. A poorly calibrated bite can cause TMJ pain, chronic headaches, speech changes, and difficulty chewing. Andy spends real time here, in multiple short appointments, refining how the teeth meet until the entire system is in balance.",
    detail:
      "TMJ-aware adjustment · multi-visit refinement · the precision step that protects your investment",
  },
  {
    id: "long-term",
    heading: "Long-Term Maintenance",
    body:
      "A well-done reconstruction can last decades — but it needs maintenance the way any precision system does. Dr. Engel and the hygiene team see reconstruction patients on a tailored schedule, watch for early signs of trouble, and make small adjustments before they become problems.",
    detail:
      "tailored recall schedule · nightguard if needed · early adjustments before issues",
  },
];

const CONCERNS = [
  "Severely worn or ground-down teeth",
  "Multiple missing teeth",
  "Past dental work that's failing",
  "TMJ pain or chronic headaches",
  "Speech difficulties from past reconstruction",
  "Difficulty chewing",
  "Bone loss in the upper or lower jaw",
  "Low confidence in your smile",
];

export default function FullMouthReconstructionPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(withCareEvidence(fullMouthReconstructionPageSchema, "reconstruction")),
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
            <li style={{ color: SAGE }}>Full Mouth Reconstruction</li>
          </ol>
        </nav>

        {/* HERO — headline overlaid on the photo's negative space (desktop),
            stacked above the photo (mobile). Single H1, repositioned by CSS. */}
        <div className="relative">
          <div className="px-6 pt-6 pb-10 text-center lg:absolute lg:inset-0 lg:z-10 lg:flex lg:items-center lg:py-0 lg:text-left">
            <div className="mx-auto w-full max-w-[1320px] lg:px-6">
              <div className="lg:max-w-[560px]">
                <p
                  className="font-inter text-[11px] font-light uppercase tracking-widest"
                  style={{ color: SAGE }}
                >
                  &mdash; full mouth reconstruction &mdash;
                </p>
                <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:text-[56px] lg:text-[54px]">
                  Full Mouth Reconstruction in Bend, Oregon
                </h1>
                <p className="mt-4 font-serif-italic text-[22px] text-charcoal-soft">Care planned around your teeth, bite, and goals.</p>
                <p className="mx-auto mt-5 max-w-[560px] font-inter text-[15px] font-light leading-[1.7] text-charcoal-soft sm:text-[17px] lg:mx-0 lg:max-w-[460px]">
                  Full mouth reconstruction is a precise endeavor. A poorly
                  executed rebuild causes TMJ pain, headaches, speech
                  difficulties, and chewing problems &mdash; for life. Dr.
                  Engel has spent over 1,000 hours of continuing education
                  learning how to do it right.
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-[380px] w-full overflow-hidden sm:h-[460px] lg:h-[55vh] lg:min-h-[560px] lg:max-h-[760px]">
            <Image
              src="/fmr-hero.webp"
              alt="Dr. Andy Engel in conversation with a patient at Living Dental Health in Bend, Oregon"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[74%_center] lg:object-center"
            />
            {/* left scrim — keeps the charcoal headline legible over the
                bright wall (desktop only) */}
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

        {/* INTRO — the "ground down over 20-30 years" framing */}
        <section className="mx-auto max-w-[1320px] px-6 pb-16 sm:pb-20">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <p className="font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              Picture a patient who has ground down their teeth over the
              last twenty or thirty years. There&rsquo;s still enough bone
              and there are still enough teeth to rebuild — but the bite
              has shifted, the muscles have adapted around it, and the jaw
              joints have learned to work in a way that isn&rsquo;t
              healthy. Reconstructing that mouth without precision
              doesn&rsquo;t fix the problem. It locks the problem in.
              That&rsquo;s why every full mouth reconstruction at Living
              Dental Health begins as a planning exercise — not a procedure.
            </p>
          </div>
        </section>

        {/* THE TRAINING — prosthodontist mentorship, the page's lead
            credibility proof. Placed after the problem framing and before
            the phases so it earns the walkthrough that follows. */}
        <section className="mx-auto max-w-[1320px] px-6 pb-16 sm:pb-20">
          <div
            className="mx-auto max-w-[820px] border-l-2 pl-6 sm:pl-10"
            style={{ borderColor: SAGE }}
          >
            <p
              className="font-inter text-[11px] font-light uppercase tracking-widest"
              style={{ color: SAGE }}
            >
              &mdash; the training &mdash;
            </p>
            <h2 className="mt-4 font-serif text-[30px] leading-[1.08] text-charcoal sm:text-[40px] md:text-[44px]">
              Trained beside a{" "}
              <span className="font-serif-italic">prosthodontist.</span>
            </h2>
            <div className="mt-6 space-y-5 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              <p>
                Full mouth reconstruction isn&rsquo;t a single procedure
                &mdash; it&rsquo;s getting the whole system right: how your
                teeth meet, how your bite distributes force, how every crown,
                veneer, and implant works together so the result lasts and
                feels natural instead of merely looking acceptable. It&rsquo;s
                the hardest thing to get right in dentistry, and it&rsquo;s
                where rebuilds most often fail in less experienced hands
                &mdash; a bite that&rsquo;s &ldquo;off,&rdquo; restorations
                that wear out early, work that has to be redone. And the
                consequences aren&rsquo;t only dental: a misaligned bite can
                cause chronic headaches, migraines, TMJ pain, and other
                symptoms that don&rsquo;t seem connected to the mouth at all.
              </p>
              <p>
                During his training, Dr. Engel had a rare opportunity: he
                worked directly alongside a prosthodontist &mdash; the
                specialist whose entire focus is rebuilding how the mouth fits
                and functions, from the bite to the full structure of the
                teeth. He learned the discipline the way it&rsquo;s actually
                mastered: not from a textbook, but at the chair, on real cases,
                over countless hours with a specialist who does this every
                day. For you, that means the dentist planning your
                reconstruction understands the full architecture of the bite
                &mdash; the part that determines whether the result holds up
                for decades or starts failing in a few years.
              </p>
            </div>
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
              Who full mouth reconstruction{" "}
              <span className="font-serif-italic">helps</span>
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

        <ComparisonTable
          id="reconstruction-comparison"
          eyebrow="scope & bite architecture"
          heading="Single-tooth care vs. smile design vs."
          headingItalic="full mouth reconstruction"
          intro="Not every worn or damaged smile needs a full reconstruction—and not every worn bite is safe to treat with cosmetic veneers alone. Dr. Engel evaluates joints, muscles, and occlusion first so the plan matches the real cause."
          caption="Comparison of single-tooth restorative dentistry, cosmetic smile design, and bite-calibrated full mouth reconstruction in Bend, Oregon."
          columns={[
            "Clinical Factor",
            "Single-Tooth Crown or Filling",
            "Cosmetic Smile Design",
            "Full Mouth Reconstruction",
          ]}
          rows={[
            [
              "Primary clinical goal",
              "Repair isolated decay, a cracked cusp, or a single worn restoration",
              "Improve tooth color, symmetry, spacing, or shape in a stable, healthy bite",
              "Rebuild lost vertical bite height, chewing function, jaw comfort, and aesthetics together",
            ],
            [
              "Typical starting condition",
              "1–2 affected teeth while neighboring teeth and jaw joints function comfortably",
              "Healthy gums and balanced occlusion with aesthetic concerns on visible front teeth",
              "Generalized bruxism/acid wear, multiple missing or failing teeth, collapsed bite, or chronic jaw strain",
            ],
            [
              "Occlusal (bite) engineering",
              "Conforms new crown or filling to your existing bite",
              "Preserves existing functional guidance while refining smile proportions",
              "Re-establishes balanced jaw joint (TMJ) position, anterior guidance, and even posterior force distribution",
            ],
            [
              "Treatment pacing",
              "Usually 1–2 appointments",
              "Typically 2–3 visits (longer if paired with ClearCorrect alignment)",
              "Comprehensive diagnostic records first, often sequenced in comfortable, predictable phases over months",
            ],
          ]}
          footnote="When an individual tooth has nerve involvement requiring root canal therapy before crown restoration, Dr. Engel coordinates with a trusted Bend endodontist and completes the final bite-calibrated restoration in-house."
        />

        <RelatedGuides
          eyebrow="reconstructive & bite guides"
          heading="Related guides for"
          headingItalic="worn or damaged teeth"
          guides={[
            {
              title: "Worn-Down or Cracked Teeth in Bend: Crowns, Veneers, or Reconstruction?",
              href: "/articles/worn-down-cracked-teeth-bend-oregon-crowns-veneers-or-bite-reconstruction",
              summary:
                "How Dr. Engel diagnoses grinding, acid erosion, cracked molars, and flattened front teeth—and chooses the most conservative lasting fix.",
            },
            {
              title: "Unmasking the Damage of Clenching and Grinding Teeth",
              href: "/articles/unmasking-the-damage-of-clenching-and-grinding-teeth-and-how-to-fight-back",
              summary:
                "Why Central Oregon stress and nighttime bruxism fracture enamel—and how custom occlusal guards and bite calibration protect restorations.",
            },
            {
              title: "Why Your Chronic Headache May Be TMD—and How Your Dentist Can Help",
              href: "/articles/why-your-chronic-headache-may-be-tmd-and-how-your-dentist-can-help",
              summary:
                "Understanding the connection between an unbalanced bite, jaw muscle fatigue, temple headaches, and restorative planning.",
            },
          ]}
        />

        <CareEvidence kind="reconstruction" awards={false} />

        {/* TRUST BLOCK — 1,000 CE hours */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[860px] p-10 text-center sm:p-16"
            style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
          >
            <h2 className="font-serif text-[36px] leading-[1.05] sm:text-[52px]">
              1,000 hours.{" "}
              <span className="font-serif-italic">Then we begin.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-[620px] font-inter text-[15px] font-light leading-[1.75] sm:text-[16px]">
              On top of his OHSU degree and surgical training, Dr. Engel has
              completed over 1,000 hours of continuing education focused
              specifically on smile design, cosmetic dentistry, and full
              mouth reconstruction. For context, most dentists complete
              20&ndash;40 continuing-education hours per year.
              That&rsquo;s the depth of preparation behind every
              reconstruction we do.
            </p>
          </div>
        </section>

        {/* RELATED — bridge to TMJ pillar (when it exists) */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[28px] leading-[1.05] text-charcoal sm:text-[36px]">
              Already living with{" "}
              <span className="font-serif-italic">TMJ symptoms?</span>
            </h2>
            <p className="mt-6 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              TMJ pain, jaw clicking, and chronic headaches are often the
              direct result of a bite that&rsquo;s out of balance &mdash;
              sometimes from past dental work, sometimes from years of
              grinding, sometimes from injury. The same precision
              principles that govern a full mouth reconstruction apply to
              TMJ treatment.
            </p>
          </div>
        </section>

        {/* FINANCING */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto max-w-[720px] border-t pt-12 sm:pt-14"
            style={{ borderColor: "rgba(28,26,23,0.18)" }}
          >
            <h2 className="font-serif text-[28px] leading-[1.05] text-charcoal sm:text-[36px]">
              Insurance &amp;{" "}
              <span className="font-serif-italic">financing</span>
            </h2>
            <p className="mt-6 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
              Full mouth reconstruction is typically planned and phased
              over months, which makes financing manageable. We accept
              most major insurance plans in-network and provide the same
              quality of care out-of-network. We accept CareCredit
              financing and offer an in-office dental plan for patients
              without insurance.
            </p>
          </div>
        </section>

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
              Start with a{" "}
              <span className="font-serif-italic">conversation.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[480px] font-inter text-[15px] font-light leading-[1.7] text-warm-gray sm:text-[16px]">
              Every reconstruction begins with a diagnostic appointment.
              Dr. Engel will walk you through exactly what your case
              involves &mdash; what&rsquo;s realistic, what it takes, and
              what it doesn&rsquo;t. No pressure, no hard sell.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/contact?treatment=crowns-reconstruction#appointment-request"
                className="inline-block rounded-full px-7 py-3 font-inter text-[12px] uppercase tracking-[0.24em] transition-opacity hover:opacity-90"
                style={{ backgroundColor: SAGE, color: "#F5F0E8" }}
              >
                Request a Diagnostic Consultation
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
