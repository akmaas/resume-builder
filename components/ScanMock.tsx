"use client";

import { useEffect, useState } from "react";

const LINES = [
  { w: "62%", tag: null },
  { w: "38%", tag: null },
  { w: "0%", tag: null, gap: true },
  { w: "24%", tag: "match" as const },
  { w: "88%", tag: null },
  { w: "71%", tag: "match" as const },
  { w: "54%", tag: null },
  { w: "0%", tag: null, gap: true },
  { w: "30%", tag: "match" as const },
  { w: "94%", tag: null },
  { w: "80%", tag: null },
  { w: "45%", tag: "match" as const },
  { w: "67%", tag: null },
];

export default function ScanMock() {
  const [score, setScore] = useState(0);

  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const duration = 2600;
    const target = 94;
    const tick = (t: number) => {
      const elapsed = ((t - start) % (duration + 900)) / duration;
      const p = Math.min(1, Math.max(0, elapsed));
      const eased = 1 - Math.pow(1 - p, 3);
      setScore(Math.round(eased * target));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="absolute -inset-3 border border-line rounded-sm pointer-events-none" />
      <div className="relative bg-white border border-ink/15 rounded-sm shadow-[6px_6px_0_0_#14181C] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-line bg-paper-dim">
          <span className="font-mono text-[11px] tracking-widest text-ink-soft">
            RESUME.PDF
          </span>
          <span className="font-mono text-[11px] tracking-widest text-signal flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-signal inline-block" />
            SCANNING
          </span>
        </div>

        <div className="relative px-5 py-5 space-y-2.5">
          {LINES.map((line, i) =>
            line.gap ? (
              <div key={i} className="h-2" />
            ) : (
              <div
                key={i}
                className={`h-2.5 rounded-[1px] ${
                  line.tag === "match" ? "bg-redact/70" : "bg-ink/10"
                }`}
                style={{ width: line.w }}
              />
            )
          )}

          <div
            className="absolute left-0 right-0 h-16 pointer-events-none animate-scanline"
            style={{
              top: "-4rem",
              background:
                "linear-gradient(to bottom, transparent, rgba(31,58,147,0.16) 45%, rgba(31,58,147,0.35) 50%, rgba(31,58,147,0.16) 55%, transparent)",
            }}
          />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-line bg-paper-dim">
          <span className="font-mono text-[11px] tracking-widest text-ink-soft">
            ATS MATCH SCORE
          </span>
          <span className="font-mono text-sm font-semibold text-signal tabular-nums">
            {score}%
          </span>
        </div>
      </div>
    </div>
  );
}
