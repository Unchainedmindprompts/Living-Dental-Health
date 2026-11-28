import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { BUSINESS } from "@/lib/business";
import { serviceMetadata } from "@/lib/metadata";
import { privacyPageSchema, serializeJsonLd } from "@/lib/schema";

const SAGE = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/privacy",
  "Website Privacy Policy & HIPAA Notice — Living Dental Health",
  "How Living Dental Health, PLLC in Bend, Oregon handles website inquiries, cookies, analytics, and clinical patient privacy.",
  "/hero-couple-enhanced.jpg"
);

const h2 =
  "mt-10 font-serif text-[24px] leading-tight text-charcoal sm:text-[28px]";
const p =
  "mt-4 font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]";
const li =
  "font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]";

export default function PrivacyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(privacyPageSchema),
        }}
      />
      <main
        className="min-h-screen text-charcoal"
        style={{ backgroundColor: "#F5F0E8" }}
      >
        <Nav />
        <div className="h-[100px]" aria-hidden />

        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[820px] px-6 pt-4"
        >
          <ol className="flex items-center gap-2 font-inter text-[11px] font-light uppercase tracking-widest text-warm-gray">
            <li>
              <Link href="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE }}>
              /
            </li>
            <li style={{ color: SAGE }}>Privacy Policy</li>
          </ol>
        </nav>

        <section className="mx-auto max-w-[820px] px-6 pt-10 pb-24 sm:pt-16">
          <p
            className="font-inter text-[11px] font-light uppercase tracking-widest"
            style={{ color: SAGE }}
          >
            &mdash; legal &amp; patient privacy &mdash;
          </p>
          <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:text-[56px]">
            Privacy <span className="font-serif-italic">Policy</span>
          </h1>
          <p className="mt-4 font-inter text-[13px] font-light text-warm-gray">
            Effective November 2026 &middot; {BUSINESS.legalName} ({BUSINESS.address.formatted})
          </p>

          <p className={`${p} mt-8`}>
            {BUSINESS.legalName}, doing business as{" "}
            <strong className="font-normal text-charcoal">
              {BUSINESS.name}
            </strong>{" "}
            at {BUSINESS.address.formatted}, respects your privacy. This Website
            Privacy Policy explains what information is collected when you visit{" "}
            <span className="text-charcoal">{BUSINESS.origin}</span> or submit a
            website inquiry, how we use and protect that information, and how
            website inquiries differ from clinical dental records.
          </p>

          <h2 className={h2}>
            Website inquiries vs. in-office HIPAA clinical records
          </h2>
          <p className={p}>
            When you become a patient of {BUSINESS.name}, your dental charts,
            digital X-rays, 3D CBCT scans, medical history forms, treatment
            plans, and billing records are Protected Health Information (PHI)
            governed by the federal Health Insurance Portability and
            Accountability Act (HIPAA) and applicable Oregon health-privacy
            laws. You can review our office{" "}
            <a
              href="/documents/consent-services-insurance-financial-hipaa.pdf"
              className="underline transition-colors hover:text-charcoal"
            >
              Consent for Services, Insurance Coverage, Financial Policy &amp;
              HIPAA Notice (PDF)
            </a>{" "}
            at any time, or request a printed copy at our front desk.
          </p>
          <p className={p}>
            Public website contact forms and standard unencrypted email are
            designed for general questions and callback requests—not clinical
            record transmission.{" "}
            <strong className="font-normal text-charcoal">
              Please do not include sensitive medical history, prescription
              lists, Social Security numbers, insurance member IDs, or payment
              card numbers in our website form.
            </strong>{" "}
            Our team gathers clinical health history directly through our
            new-patient intake process or by phone at{" "}
            <a href={BUSINESS.phoneHref} className="underline">
              {BUSINESS.phoneDisplay}
            </a>
            .
          </p>

          <h2 className={h2}>Information we collect on this website</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li className={li}>
              <strong className="font-normal text-charcoal">
                Appointment &amp; contact inquiries:
              </strong>{" "}
              When you submit our{" "}
              <Link href="/contact" className="underline">
                contact form
              </Link>{" "}
              or email us, we receive your name, the phone number and/or email
              address you provide, and any optional message you share.
            </li>
            <li className={li}>
              <strong className="font-normal text-charcoal">
                Technical &amp; security logs:
              </strong>{" "}
              Our website hosting provider processes standard HTTP request data
              (such as IP address, browser type, requested page, and timestamp)
              to deliver pages reliably, block automated spam, and maintain site
              security.
            </li>
            <li className={li}>
              <strong className="font-normal text-charcoal">
                Aggregated site analytics:
              </strong>{" "}
              When analytics are enabled, we measure general page traffic and
              appointment-button interactions in aggregate so we can improve
              navigation and patient education guides.
            </li>
          </ul>

          <h2 className={h2}>How we use website information</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li className={li}>
              Calling or emailing you back to answer questions and schedule
              dental appointments at our Bend office.
            </li>
            <li className={li}>
              Operating, securing, and troubleshooting this website and our
              contact form.
            </li>
            <li className={li}>
              Complying with applicable Oregon and federal legal obligations.
            </li>
          </ul>
          <p className={p}>
            We <strong className="font-normal text-charcoal">never</strong>{" "}
            sell, rent, or trade visitor names, phone numbers, or email
            addresses to data brokers, ad networks, or third-party marketers.
          </p>

          <h2 className={h2}>Service providers &amp; data security</h2>
          <p className={p}>
            This website is hosted on Vercel and transmits contact-form messages
            to our practice inbox ({BUSINESS.email}) via Resend over encrypted
            HTTPS connections. Access to our practice inbox and office phone
            records is restricted to authorized {BUSINESS.name} team members.
          </p>

          <h2 className={h2}>Cookies</h2>
          <p className={p}>
            Our site uses only essential technical and analytics cookies as
            needed to keep pages responsive and understand aggregate site usage.
            You can block or clear cookies at any time in your browser settings
            without losing access to our service pages, downloadable patient
            forms, or phone contact details.
          </p>

          <h2 className={h2}>Children&rsquo;s privacy</h2>
          <p className={p}>
            {BUSINESS.name} welcomes dental patients {BUSINESS.newPatientAges},
            and this website is intended for adults and parents or legal
            guardians coordinating family dental care. We do not knowingly
            solicit personal information online from children under 13.
          </p>

          <h2 className={h2}>Questions or privacy requests</h2>
          <p className={p}>
            To ask a question about this Privacy Policy, request updates or
            deletion of a website inquiry you sent, or speak with our Privacy
            Officer regarding in-office HIPAA records, contact us directly:
          </p>
          <p className={p}>
            <strong className="font-normal text-charcoal">
              {BUSINESS.legalName}
            </strong>
            <br />
            {BUSINESS.address.formatted}
            <br />
            Phone:{" "}
            <a href={BUSINESS.phoneHref} className="underline">
              {BUSINESS.phoneDisplay}
            </a>{" "}
            ({BUSINESS.hours.inlineSummary})
            <br />
            Email:{" "}
            <a href={BUSINESS.emailHref} className="underline">
              {BUSINESS.email}
            </a>
          </p>
        </section>
      </main>
    </>
  );
}
