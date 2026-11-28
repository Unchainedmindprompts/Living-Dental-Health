import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import { BUSINESS } from "@/lib/business";

const SAGE = "#556649";
const CREAM = "#F5F0E8";

export const metadata: Metadata = {
  title: "Page Not Found — Living Dental Health",
  description:
    "The page you requested could not be found. Explore dental care in Bend, Oregon with Dr. Andy Engel or call (541) 550-5311.",
  robots: { index: false, follow: true },
};

const QUICK_LINKS = [
  { label: "General Dentistry", href: "/general-dentistry" },
  { label: "Cosmetic Dentistry", href: "/cosmetic-dentistry" },
  { label: "Dental Implants", href: "/dental-implants" },
  { label: "Implants & Oral Surgery", href: "/implants-surgery" },
  { label: "Full Mouth Reconstruction", href: "/full-mouth-reconstruction" },
  { label: "New Patient Info & Forms", href: "/patient-info" },
  { label: "Meet Dr. Andy Engel", href: "/about" },
  { label: "Dental Health Articles", href: "/articles" },
];

export default function NotFound() {
  return (
    <main
      className="min-h-screen text-charcoal"
      style={{ backgroundColor: CREAM }}
    >
      <Nav />
      <div className="h-[100px]" aria-hidden />

      <section className="mx-auto max-w-[920px] px-6 pt-14 pb-24 text-center sm:pt-24 sm:pb-32">
        <p
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: SAGE }}
        >
          &mdash; 404 &middot; page not found &mdash;
        </p>
        <h1 className="mt-5 font-serif text-[42px] leading-[1.06] text-charcoal sm:text-[64px]">
          That page isn&rsquo;t{" "}
          <span className="font-serif-italic">in our chart.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-[540px] font-inter text-[16px] font-light leading-[1.7] text-warm-gray">
          The link you followed may have moved during our site update. You can
          head back to our homepage, explore our Bend dental services below, or
          call our front desk directly at{" "}
          <a
            href={BUSINESS.phoneHref}
            className="underline transition-colors hover:text-charcoal"
          >
            {BUSINESS.phoneDisplay}
          </a>
          .
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center rounded-full px-8 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] transition-opacity hover:opacity-90"
            style={{ backgroundColor: SAGE, color: CREAM }}
          >
            Back to homepage
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-full border px-8 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-cream-deep"
            style={{ borderColor: "rgba(28,26,23,0.28)" }}
          >
            Contact &amp; schedule
          </Link>
          <a
            href={BUSINESS.phoneHref}
            className="inline-flex items-center rounded-full border px-8 py-3.5 font-inter text-[12px] uppercase tracking-[0.2em] transition-colors hover:bg-cream-deep"
            style={{ borderColor: SAGE, color: SAGE }}
          >
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>

        <div
          className="mx-auto mt-16 max-w-[760px] border-t pt-12 text-left"
          style={{ borderColor: "rgba(28,26,23,0.16)" }}
        >
          <p
            className="text-center font-inter text-[11px] font-light uppercase tracking-widest"
            style={{ color: SAGE }}
          >
            Explore Living Dental Health
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between border-b pb-3 font-serif text-[20px] text-charcoal transition-colors hover:opacity-75"
                  style={{ borderColor: "rgba(28,26,23,0.12)" }}
                >
                  <span>{item.label}</span>
                  <span aria-hidden style={{ color: SAGE }}>
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
