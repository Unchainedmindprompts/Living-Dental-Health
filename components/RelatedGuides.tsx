import Link from "next/link";

export type RelatedGuideItem = {
  title: string;
  href: string;
  summary: string;
};

const SAGE = "#556649";

export default function RelatedGuides({
  eyebrow = "related bend patient guides",
  heading = "Helpful reading",
  headingItalic = "before your visit",
  guides,
}: {
  eyebrow?: string;
  heading?: string;
  headingItalic?: string;
  guides: readonly RelatedGuideItem[];
}) {
  return (
    <section className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24">
      <div
        className="mx-auto max-w-[1100px] border-t pt-12 sm:pt-14"
        style={{ borderColor: "rgba(28,26,23,0.18)" }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p
              className="font-inter text-[11px] font-light uppercase tracking-widest"
              style={{ color: SAGE }}
            >
              &mdash; {eyebrow} &mdash;
            </p>
            <h2 className="mt-3 font-serif text-[28px] leading-[1.08] text-charcoal sm:text-[38px]">
              {heading}{" "}
              {headingItalic ? (
                <span className="font-serif-italic">{headingItalic}</span>
              ) : null}
            </h2>
          </div>
          <Link
            href="/articles"
            className="font-inter text-[12px] uppercase tracking-[0.18em] underline underline-offset-4 transition-opacity hover:opacity-75"
            style={{ color: SAGE }}
          >
            All Bend dental guides &rarr;
          </Link>
        </div>

        <div
          className={`mt-8 grid gap-4 sm:gap-6 ${
            guides.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {guides.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="group flex flex-col justify-between rounded-xl p-6 transition-colors sm:p-7"
              style={{ backgroundColor: "#EAE0CF" }}
            >
              <div>
                <h3 className="font-serif text-[22px] leading-[1.16] text-charcoal transition-opacity group-hover:opacity-80 sm:text-[24px]">
                  {g.title}
                </h3>
                <p className="mt-3 font-inter text-[14px] font-light leading-[1.7] text-charcoal-soft">
                  {g.summary}
                </p>
              </div>
              <span
                className="mt-5 inline-flex items-center gap-2 font-inter text-[11px] uppercase tracking-[0.18em]"
                style={{ color: SAGE }}
              >
                Read guide &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
