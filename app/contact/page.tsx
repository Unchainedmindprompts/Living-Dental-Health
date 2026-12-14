import type { Metadata } from "next";
import { serviceMetadata } from "@/lib/metadata";
import Link from "next/link";
import Nav from "@/components/Nav";
import ContactForm from "@/components/ContactForm";
import { BUSINESS } from "@/lib/business";
import { contactPageSchema, serializeJsonLd } from "@/lib/schema";

const SAGE = "#556649";
const CREAM = "#F5F0E8";
const LABEL = CREAM;
const SOFT = CREAM;
const RULE = "rgba(245,240,232,0.18)";

export const metadata: Metadata = serviceMetadata(
  "/contact",
  "Contact — Living Dental Health",
  "Phone, email, address, and hours for Living Dental Health in Bend, Oregon — plus a quick form to get in touch.",
  "/hero-couple-enhanced.jpg",
);

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(contactPageSchema),
        }}
      />
      <main
        className="min-h-screen"
        style={{ backgroundColor: SAGE, color: CREAM }}
      >
        <Nav />

        {/* push content below the fixed utility + main nav (36 + 64 = 100px) */}
        <div className="h-[100px]" aria-hidden />

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[1320px] px-6 pt-4"
        >
          <ol className="flex items-center gap-2 font-inter text-[11px] font-light uppercase tracking-widest opacity-80">
            <li>
              <Link href="/" className="hover:underline underline-offset-4">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>Contact</li>
          </ol>
        </nav>

        {/* HEADER */}
        <section className="mx-auto max-w-[1320px] px-6 pt-12 pb-12 text-center sm:pt-20 sm:pb-14">
          <p
            className="font-inter text-[11px] font-light uppercase tracking-widest"
            style={{ color: LABEL }}
          >
            — get in touch —
          </p>
          <h1
            className="mt-6 font-serif text-[56px] leading-[1.02] sm:text-[88px] md:text-[112px]"
            style={{ color: CREAM }}
          >
            Let&rsquo;s <span className="font-serif-italic">talk.</span>
          </h1>
          <p
            className="mx-auto mt-8 max-w-[620px] font-inter text-[16px] font-light leading-[1.7] sm:text-[18px]"
            style={{ color: SOFT }}
          >
            Tell us how to reach you and we&rsquo;ll find a time that works.
            This is an appointment request; our team will contact you to confirm
            a visit. Prefer to talk? Call {BUSINESS.phoneDisplay}.
          </p>
        </section>

        {/* FORM */}
        <section className="mx-auto max-w-[1320px] px-6 pb-16 sm:pb-20">
          <ContactForm />
        </section>

        {/* OR CALL */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 text-center sm:pb-24">
          <p
            className="font-inter text-[11px] font-light uppercase tracking-widest"
            style={{ color: LABEL }}
          >
            — or call —
          </p>
          <a
            href={BUSINESS.phoneHref}
            aria-label={`Call ${BUSINESS.name} at ${BUSINESS.phoneDisplay}`}
            className="mt-4 inline-block font-serif text-[34px] leading-none hover:underline underline-offset-4 sm:text-[44px]"
            style={{ color: CREAM, letterSpacing: "-0.01em" }}
          >
            {BUSINESS.phoneDisplay}
          </a>
        </section>

        {/* EMAIL · VISIT · HOURS */}
        <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
          <div
            className="mx-auto grid max-w-[960px] gap-10 border-t pt-12 sm:grid-cols-3 sm:gap-8 sm:pt-14"
            style={{ borderColor: RULE }}
          >
            <div className="text-center">
              <p
                className="font-inter text-[11px] font-light uppercase tracking-widest"
                style={{ color: LABEL }}
              >
                Email
              </p>
              <a
                href={`mailto:${BUSINESS.email}`}
                className="mt-4 inline-block font-serif-italic text-[20px] leading-tight hover:underline underline-offset-4 sm:text-[22px]"
                style={{ color: CREAM }}
              >
                {BUSINESS.email}
              </a>
            </div>

            <div className="text-center">
              <p
                className="font-inter text-[11px] font-light uppercase tracking-widest"
                style={{ color: LABEL }}
              >
                Visit
              </p>
              <address
                className="mt-4 font-serif-italic text-[20px] not-italic leading-[1.35] sm:text-[22px]"
                style={{ color: CREAM }}
              >
                {BUSINESS.address.streetAddress}
                <br />
                {BUSINESS.address.addressLocality}, {BUSINESS.address.addressRegion}{" "}
                {BUSINESS.address.postalCode}
              </address>
            </div>

            <div className="text-center">
              <p
                className="font-inter text-[11px] font-light uppercase tracking-widest"
                style={{ color: LABEL }}
              >
                Hours
              </p>
              <dl
                className="mx-auto mt-4 inline-grid grid-cols-[auto_auto] gap-x-6 gap-y-1.5 font-inter text-[14px] font-light"
                style={{ color: CREAM }}
              >
                <dt className="text-left" style={{ color: LABEL }}>
                  Mon
                </dt>
                <dd className="text-right">Closed</dd>
                <dt className="text-left" style={{ color: LABEL }}>
                  Tue&ndash;Fri
                </dt>
                <dd className="text-right">8a&ndash;5p</dd>
                <dt className="text-left" style={{ color: LABEL }}>
                  Sat&ndash;Sun
                </dt>
                <dd className="text-right">Closed</dd>
              </dl>
            </div>
          </div>
        </section>

        {/* FOOTER NOTE */}
        <section className="mx-auto max-w-[1320px] px-6 pb-24 text-center sm:pb-32">
          <p
            className="mx-auto max-w-[520px] font-inter text-[13px] font-light leading-[1.7] sm:text-[14px]"
            style={{ color: SOFT }}
          >
            New patients welcome. For dental emergencies during business hours,
            please call us directly.
          </p>
        </section>
      </main>
    </>
  );
}
