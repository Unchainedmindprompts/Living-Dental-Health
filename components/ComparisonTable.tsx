export type ComparisonTableData = {
  id?: string;
  eyebrow: string;
  heading: string;
  headingItalic?: string;
  intro?: string;
  caption: string;
  columns: string[];
  rows: string[][];
  footnote?: string;
};

const SAGE = "#556649";

export default function ComparisonTable({
  id,
  eyebrow,
  heading,
  headingItalic,
  intro,
  caption,
  columns,
  rows,
  footnote,
}: ComparisonTableData) {
  return (
    <section
      id={id}
      className="mx-auto max-w-[1320px] px-6 pb-20 sm:pb-24 scroll-mt-[120px]"
    >
      <div
        className="mx-auto max-w-[1100px] border-t pt-12 sm:pt-14"
        style={{ borderColor: "rgba(28,26,23,0.18)" }}
      >
        <p
          className="font-inter text-[11px] font-light uppercase tracking-widest"
          style={{ color: SAGE }}
        >
          &mdash; {eyebrow} &mdash;
        </p>
        <h2 className="mt-3 font-serif text-[30px] leading-[1.08] text-charcoal sm:text-[40px]">
          {heading}
          {headingItalic ? (
            <>
              {" "}
              <span className="font-serif-italic">{headingItalic}</span>
            </>
          ) : null}
        </h2>
        {intro ? (
          <p className="mt-4 max-w-[740px] font-inter text-[15px] font-light leading-[1.75] text-charcoal-soft sm:text-[16px]">
            {intro}
          </p>
        ) : null}

        <div
          className="mt-8 overflow-x-auto rounded-xl border"
          style={{
            borderColor: "rgba(28,26,23,0.16)",
            backgroundColor: "#FAF7F1",
          }}
        >
          <table className="w-full min-w-[640px] border-collapse text-left font-inter text-[14px] leading-[1.65] text-charcoal-soft sm:text-[15px]">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr
                className="border-b"
                style={{
                  backgroundColor: "#EAE0CF",
                  borderColor: "rgba(28,26,23,0.16)",
                }}
              >
                {columns.map((col, idx) => (
                  <th
                    key={col}
                    scope="col"
                    className={`px-5 py-4 font-serif text-[18px] font-medium leading-snug text-charcoal sm:px-6 sm:text-[20px] ${
                      idx === 0 ? "w-[24%]" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr
                  key={row[0] ?? rIdx}
                  className="border-b last:border-b-0"
                  style={{ borderColor: "rgba(28,26,23,0.10)" }}
                >
                  {row.map((cell, cIdx) =>
                    cIdx === 0 ? (
                      <th
                        key={`${rIdx}-${cIdx}`}
                        scope="row"
                        className="px-5 py-4 align-top font-medium text-charcoal sm:px-6"
                      >
                        {cell}
                      </th>
                    ) : (
                      <td
                        key={`${rIdx}-${cIdx}`}
                        className="px-5 py-4 align-top font-light text-charcoal-soft sm:px-6"
                      >
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {footnote ? (
          <p className="mt-4 max-w-[780px] font-inter text-[13px] font-light leading-[1.65] text-warm-gray">
            {footnote}
          </p>
        ) : null}
      </div>
    </section>
  );
}
