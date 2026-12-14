import type { Metadata } from "next";
import { serviceMetadata } from "@/lib/metadata";
import Link from "next/link";
import Nav from "@/components/Nav";
import ArticleCard from "@/components/ArticleCard";
import LogicalNextStepCard from "@/components/LogicalNextStepCard";
import { articlesPageSchema, serializeJsonLd } from "@/lib/schema";
import { getAllArticles } from "@/lib/articles";

const SAGE = "#556649";
const SAGE_LABEL = "#556649";

export const metadata: Metadata = serviceMetadata(
  "/articles",
  "Articles — Living Dental Health, Bend Oregon",
  "Practical dental health information from Dr. Andy Engel and the Living Dental Health team in Bend, Oregon — 28 years of experience, written down.",
  "/cosmetic-secondary.webp",
);

export default function ArticlesPage() {
  const articles = getAllArticles();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(articlesPageSchema),
        }}
      />
      <main
        className="min-h-screen text-charcoal"
        style={{ backgroundColor: "#F5F0E8" }}
      >
        <Nav />
        <div className="h-[100px]" aria-hidden />

        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1320px] px-6 pt-4">
          <ol className="flex items-center gap-2 font-inter text-[11px] font-light uppercase tracking-widest text-warm-gray">
            <li>
              <Link href="/" className="transition-colors hover:text-charcoal">
                Home
              </Link>
            </li>
            <li aria-hidden style={{ color: SAGE_LABEL }}>
              /
            </li>
            <li style={{ color: SAGE }}>Articles</li>
          </ol>
        </nav>

        {/* HEADER */}
        <section className="mx-auto max-w-[1320px] px-6 pt-8 pb-10 text-center sm:pt-12">
          <p
            className="font-inter text-[11px] font-light uppercase tracking-widest"
            style={{ color: SAGE }}
          >
            &mdash; articles &mdash;
          </p>
          <h1 className="mt-5 font-serif text-[40px] leading-[1.05] text-charcoal sm:mt-6 sm:text-[64px] md:text-[80px]">
            Dental health, <span className="font-serif-italic">explained.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[620px] font-inter text-[16px] font-light leading-[1.7] text-warm-gray sm:text-[18px]">
            Practical information from Dr. Andy Engel and the Living Dental
            Health team. 28 years of experience, written down.
          </p>
        </section>

        {/* ARTICLES GRID */}
        <section className="mx-auto max-w-[1320px] px-6 pt-6 pb-24 sm:pt-10 sm:pb-32">
          <div className="mx-auto grid max-w-[1200px] gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.slug} {...a} />
            ))}
          </div>
        </section>

        <LogicalNextStepCard
          treatment="new-patient"
          maxWidthClass="max-w-[960px]"
        />
      </main>
    </>
  );
}
