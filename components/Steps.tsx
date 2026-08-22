const STEPS = [
  {
    n: "01",
    title: "Fill in, or drop in what you have",
    body: "Type your experience into a plain form, or upload an existing resume (PDF or Word) to pull the text over and copy it into place.",
  },
  {
    n: "02",
    title: "We format it to parser rules",
    body: "Single column, standard section headers, no tables, no icons, no text boxes — the layout choices that keep parsers from scrambling your resume.",
  },
  {
    n: "03",
    title: "Export a real, text-based file",
    body: "Download a selectable-text PDF or a .docx, not a flattened image — so the words are still the words on the other end.",
  },
];

export default function Steps() {
  return (
    <section id="how-it-works" className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex items-baseline justify-between mb-10">
        <h2 className="font-mono text-sm tracking-widest text-ink-soft uppercase">
          How it works
        </h2>
        <span className="hidden sm:block font-mono text-[12px] text-ink-soft">
          three steps, in order
        </span>
      </div>
      <div className="grid sm:grid-cols-3 gap-px bg-line border border-line">
        {STEPS.map((s) => (
          <div key={s.n} className="bg-paper p-7">
            <span className="font-mono text-3xl font-semibold text-redact">
              {s.n}
            </span>
            <h3 className="font-mono text-[15px] font-semibold mt-4 mb-2">
              {s.title}
            </h3>
            <p className="text-[14.5px] leading-relaxed text-ink-soft">
              {s.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
