import Link from "next/link";
import Image from "next/image";
import Nav from "@/components/Nav";
import ComparisonTable from "@/components/ComparisonTable";
import RelatedGuides from "@/components/RelatedGuides";
import { cosmeticServices, CosmeticServiceKey } from "@/lib/cosmetic-services";
import {
  whiteningPageSchema,
  alignersPageSchema,
  serializeJsonLd,
} from "@/lib/schema";

export default function CosmeticServicePage({
  kind,
}: {
  kind: CosmeticServiceKey;
}) {
  const service = cosmeticServices[kind];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(
            kind === "whitening" ? whiteningPageSchema : alignersPageSchema
          ),
        }}
      />
      <Nav />
      <main className="min-h-screen bg-cream pb-20 pt-[120px] text-charcoal">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-[1200px] px-6 text-[12px] text-warm-gray"
        >
          <Link href="/">Home</Link> /{" "}
          <Link href="/cosmetic-dentistry">Cosmetic Dentistry</Link> /{" "}
          {service.label}
        </nav>
        <header className="mx-auto grid max-w-[1200px] items-center gap-8 px-6 py-10 lg:grid-cols-2 lg:gap-14 lg:py-16">
          <div>
            <p className="font-inter text-[11px] uppercase tracking-eyebrow text-sage">
              Cosmetic Dentistry · Bend, Oregon
            </p>
            <h1 className="mt-4 font-serif text-[42px] leading-[1.06] sm:text-[56px]">
              {service.title}
            </h1>
            <p className="mt-5 text-[17px] leading-[1.7] text-charcoal-soft">
              {service.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/contact?treatment=cosmetic-aligners#appointment-request"
                className="rounded-full bg-sage px-7 py-3.5 font-inter text-[13px] uppercase tracking-[0.18em] text-cream transition-opacity hover:opacity-90"
              >
                {service.cta}
              </Link>
              <a
                href="tel:+15415505311"
                className="rounded-full border border-line px-7 py-3.5 font-inter text-[13px] uppercase tracking-[0.18em] text-charcoal transition-colors hover:border-charcoal"
              >
                Call (541) 550-5311
              </a>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream-deep">
            <Image
              src={service.image}
              alt={service.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
        </header>
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {service.sections.map((section) => (
              <section
                key={section.heading}
                className="rounded-xl bg-cream-deep p-7 sm:p-9"
              >
                <h2 className="font-serif text-[28px] leading-tight">
                  {section.heading}
                </h2>
                <p className="mt-4 text-[15px] leading-[1.8] text-charcoal-soft">
                  {section.body}
                </p>
                {"link" in section && (
                  <Link
                    className="mt-5 inline-block text-sage underline underline-offset-4"
                    href={section.link.href}
                  >
                    {section.link.label}
                  </Link>
                )}
                {"source" in section && (
                  <a
                    className="mt-5 inline-block text-[13px] text-sage underline underline-offset-4"
                    href={section.source.url}
                  >
                    {section.source.label}
                  </a>
                )}
              </section>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <ComparisonTable
            eyebrow={service.comparisonTable.eyebrow}
            heading={service.comparisonTable.heading}
            headingItalic={service.comparisonTable.headingItalic}
            intro={service.comparisonTable.intro}
            caption={service.comparisonTable.caption}
            columns={[...service.comparisonTable.columns]}
            rows={service.comparisonTable.rows.map((r) => [...r])}
            footnote={service.comparisonTable.footnote}
          />
          <RelatedGuides guides={service.relatedGuides} />
        </div>

        <div className="mx-auto max-w-[1200px] px-6">
          <section className="mx-auto max-w-[800px] pb-16">
            <h2 className="font-serif text-[34px]">
              Your questions, answered.
            </h2>
            <dl className="mt-7">
              {service.faq.map((f) => (
                <div key={f.q} className="border-t border-rule py-6">
                  <dt>
                    <h3 className="font-serif text-[23px]">{f.q}</h3>
                  </dt>
                  <dd className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
                    {f.a}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-xl bg-sage p-8 text-cream sm:p-12">
            <h2 className="font-serif text-[34px]">
              Let’s talk about your smile.
            </h2>
            <p className="mt-4 max-w-[700px] leading-relaxed">
              Meet Dr. Andy Engel, explore your options, and decide on a plan
              that makes sense for you. An inquiry is a request; our team will
              contact you to arrange a visit.
            </p>
            <div className="mt-6 flex flex-wrap gap-5">
              <Link
                href="/contact?treatment=cosmetic-aligners#appointment-request"
                className="rounded-full bg-cream px-7 py-3 text-sage"
              >
                {service.cta}
              </Link>
              <a
                href="tel:+15415505311"
                className="rounded-full border border-cream/55 px-7 py-3 text-cream transition-colors hover:border-cream"
              >
                Call (541) 550-5311
              </a>
              <Link
                href="/about"
                className="self-center underline underline-offset-4"
              >
                Meet Dr. Engel
              </Link>
              <Link
                href="/cosmetic-dentistry"
                className="self-center underline underline-offset-4"
              >
                All cosmetic services
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
