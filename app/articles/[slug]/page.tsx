import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import LogicalNextStepCard from "@/components/LogicalNextStepCard";
import { matchArticleTreatment } from "@/lib/agent-handoff";
import { BUSINESS } from "@/lib/business";
import { articlePostSchema, serializeJsonLd, toUtcIso8601 } from "@/lib/schema";
import { formatDate, getArticle, getArticleSlugs } from "@/lib/articles";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const article = getArticle(params.slug);
  if (!article) return {};
  const { meta } = article;
  const url = `https://livingdentalhealth.com/articles/${meta.slug}`;
  const publishedTime = toUtcIso8601(meta.datePublished);
  const rawModified = toUtcIso8601(meta.dateModified || meta.datePublished);
  const modifiedTime =
    new Date(rawModified) < new Date(publishedTime) ? publishedTime : rawModified;
  const imageUrl = meta.featuredImage
    ? meta.featuredImage.startsWith("http")
      ? meta.featuredImage
      : `https://livingdentalhealth.com${meta.featuredImage}`
    : undefined;
  return {
    title: `${meta.seoTitle || meta.title} | Living Dental Health`,
    description: meta.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: meta.title,
      description: meta.excerpt,
      url,
      publishedTime,
      modifiedTime,
      images: imageUrl ? [imageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.excerpt,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getArticle(params.slug);
  if (!article) notFound();
  const { meta, html } = article;

  const schema = articlePostSchema({
    slug: meta.slug,
    title: meta.title,
    excerpt: meta.excerpt,
    datePublished: meta.datePublished,
    dateModified: meta.dateModified,
    featuredImage: meta.featuredImage,
    alternativeHeadline: meta.alternativeHeadline,
    articleSection: meta.articleSection,
    keywords: meta.keywords,
    about: meta.about,
    mentions: meta.mentions,
    citations: meta.citations,
    faq: meta.faq,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(schema),
        }}
      />
      <main
        className="min-h-screen text-charcoal"
        style={{ backgroundColor: "#F5F0E8" }}
      >
        <Nav />
        <div className="h-[100px]" aria-hidden />

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[760px] px-6 pt-4">
          <ol className="flex flex-wrap items-center gap-2 font-inter text-[11px] font-light uppercase tracking-widest text-warm-gray">
            <li>
              <Link href="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE_LABEL }}>
              /
            </li>
            <li>
              <Link
                href="/articles"
                className="transition-colors hover:text-charcoal"
              >
                Articles
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE_LABEL }}>
              /
            </li>
            <li style={{ color: SAGE }}>{meta.title}</li>
          </ol>
        </nav>

        {/* HEADER */}
        <header className="mx-auto max-w-[760px] px-6 pt-8 sm:pt-10">
          <p className="eyebrow">
            <time dateTime={toUtcIso8601(meta.datePublished)}>
              {formatDate(meta.datePublished)}
            </time>
          </p>
          <h1 className="mt-4 font-serif text-[34px] leading-[1.08] text-charcoal sm:text-[46px] md:text-[52px]">
            {meta.title}
          </h1>
          <p className="mt-4 font-inter text-[13px] leading-relaxed text-charcoal-soft">
            Living Dental Health · <Link href="/about" className="underline underline-offset-4">About Dr. Andy Engel</Link>
            {meta.dateModified.slice(0, 10) > meta.datePublished.slice(0, 10) ? (
              <> · Updated <time dateTime={toUtcIso8601(meta.dateModified)}>{formatDate(meta.dateModified)}</time></>
            ) : null}
          </p>
        </header>

        {/* FEATURED IMAGE */}
        {meta.featuredImage ? (
          <figure className="mx-auto mt-8 max-w-[1000px] px-6 sm:mt-10">
            <Image
              src={meta.featuredImage}
              alt={meta.imageAlt || meta.title}
              width={meta.imageWidth ?? 1200}
              height={meta.imageHeight ?? 750}
              priority
              sizes="(min-width: 1024px) 952px, 94vw"
              className="h-auto w-full rounded-[2px] object-cover"
            />
          </figure>
        ) : null}

        {/* BODY */}
        <article
          className="article-prose mx-auto max-w-[680px] px-6 pb-16 pt-10 sm:pt-12 sm:pb-20"
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* FAQ — visible companion to the FAQPage schema (only on upgraded posts) */}
        {meta.faq && meta.faq.length > 0 ? (
          <section className="mx-auto max-w-[680px] px-6 pb-16 sm:pb-20">
            <div
              className="border-t pt-12 sm:pt-14"
              style={{ borderColor: "rgba(28,26,23,0.18)" }}
            >
              <h2 className="font-serif text-[28px] leading-[1.1] text-charcoal sm:text-[34px]">
                Frequently asked{" "}
                <span className="font-serif-italic">questions</span>
              </h2>
              <dl className="mt-8">
                {meta.faq.map((f) => (
                  <div
                    key={f.q}
                    className="border-t py-6 first:border-t-0 first:pt-0"
                    style={{ borderColor: "rgba(28,26,23,0.12)" }}
                  >
                    <dt className="font-serif text-[19px] leading-snug text-charcoal sm:text-[21px]">
                      <h3>{f.q}</h3>
                    </dt>
                    <dd className="mt-3 font-inter text-[15px] font-light leading-[1.7] text-charcoal-soft">
                      {f.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ) : null}

        {/* SOURCES & VERIFICATION SCOPE */}
        {meta.citations && meta.citations.length > 0 ? (
          <section
            aria-labelledby="article-sources-heading"
            className="mx-auto max-w-[680px] px-6 pb-16 sm:pb-20"
          >
            <div
              className="border-t pt-10 sm:pt-12"
              style={{ borderColor: "rgba(28,26,23,0.18)" }}
            >
              <p
                className="font-inter text-[11px] font-light uppercase tracking-widest"
                style={{ color: SAGE }}
              >
                Sources &amp; Verification Scope
              </p>
              <h2
                id="article-sources-heading"
                className="mt-3 font-serif text-[24px] leading-[1.15] text-charcoal sm:text-[28px]"
              >
                Clinical &amp; public-health{" "}
                <span className="font-serif-italic">references</span>
              </h2>
              <p className="mt-3 font-inter text-[13px] font-light leading-[1.65] text-warm-gray">
                Reviewed for educational clarity by Dr. Andrew W. Engel, DMD
                (OHSU School of Dentistry; Individual NPI {BUSINESS.doctor.npi}). Patient
                guides summarize general dental evidence and never replace an
                individual in-office examination.
              </p>
              <ul className="mt-6 space-y-3.5">
                {meta.citations.map((c) => (
                  <li
                    key={c.url}
                    className="font-inter text-[14px] font-light leading-[1.6] text-charcoal-soft"
                  >
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 transition-colors hover:text-charcoal"
                      style={{ color: SAGE }}
                    >
                      {c.name}
                    </a>
                    {c.publisher ? (
                      <span className="text-warm-gray"> — {c.publisher}</span>
                    ) : null}
                    {c.description ? (
                      <span className="block text-[13px] text-warm-gray">
                        {c.description}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <LogicalNextStepCard
          treatment={matchArticleTreatment(meta)}
          maxWidthClass="max-w-[680px]"
        />

        {/* BACK LINK */}
        <div className="mx-auto max-w-[680px] px-6 pb-28">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 font-inter text-[12px] uppercase tracking-[0.18em] hover:underline underline-offset-4"
            style={{ color: SAGE }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path
                d="M11 3L3 11M3 11H9.5M3 11V4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            All articles
          </Link>
        </div>
      </main>
    </>
  );
}
