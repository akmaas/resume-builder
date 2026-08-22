const FEATURES = [
  {
    label: "Layout",
    title: "One column, top to bottom",
    body: "No side columns, no tables. Parsers read left-to-right, top-to-bottom — anything else risks scrambled order.",
  },
  {
    label: "Headers",
    title: "Section names parsers expect",
    body: "\u201CExperience,\u201D \u201CEducation,\u201D \u201CSkills\u201D — plain labels instead of creative ones a parser won't recognize.",
  },
  {
    label: "Fonts",
    title: "Standard, embedded, selectable",
    body: "Arial, Calibri, Helvetica — real text, not text rendered as an image or vector shape.",
  },
  {
    label: "Files",
    title: "PDF or Word, your choice",
    body: "Export whichever format the job posting asks for, generated from the same underlying data.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20">
      <h2 className="font-mono text-sm tracking-widest text-ink-soft uppercase mb-10">
        What the format actually does
      </h2>
      <div className="grid sm:grid-cols-2 gap-8">
        {FEATURES.map((f) => (
          <div key={f.label} className="flex gap-5">
            <span className="font-mono text-[11px] tracking-widest text-signal border border-signal/40 bg-signal-dim px-2 py-1 h-fit whitespace-nowrap">
              {f.label}
            </span>
            <div>
              <h3 className="font-mono text-[15px] font-semibold mb-1.5">
                {f.title}
              </h3>
              <p className="text-[14.5px] leading-relaxed text-ink-soft">
                {f.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
