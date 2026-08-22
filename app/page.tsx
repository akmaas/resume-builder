import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScanMock from "@/components/ScanMock";
import Steps from "@/components/Steps";
import FeatureGrid from "@/components/FeatureGrid";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-8 grid lg:grid-cols-2 gap-14 items-center">
          <div className="animate-fadein">
            <span className="font-mono text-[12px] tracking-widest text-redact uppercase">
              Free · No account · Runs in your browser
            </span>
            <h1 className="font-mono text-[2.6rem] sm:text-[3.2rem] leading-[1.05] font-semibold tracking-tight mt-4">
              Build a resume that clears the scan.
            </h1>
            <p className="text-[17px] leading-relaxed text-ink-soft mt-6 max-w-lg">
              Most resumes are read by software before a person ever sees
              them. Fill in your details — or upload what you already have —
              and get back a clean, single-column resume built to survive
              that first pass.
            </p>
            <div className="flex flex-wrap gap-4 mt-9">
              <Link
                href="/builder"
                className="font-mono text-[14px] px-6 py-3.5 bg-ink text-paper hover:bg-scan transition-colors"
              >
                start building →
              </Link>
              <a
                href="#how-it-works"
                className="font-mono text-[14px] px-6 py-3.5 border border-ink/20 hover:border-ink transition-colors"
              >
                see how it works
              </a>
            </div>
          </div>
          <ScanMock />
        </section>

        <Steps />
        <FeatureGrid />

        <section className="max-w-6xl mx-auto px-6 py-8">
          <div className="border border-ink bg-ink text-paper px-8 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-mono text-xl font-semibold">
                Your resume, formatted for the parser.
              </h2>
              <p className="text-[14.5px] text-paper/70 mt-2 max-w-md">
                Ten minutes with the form, and a download you can use today.
              </p>
            </div>
            <Link
              href="/builder"
              className="font-mono text-[14px] px-6 py-3.5 bg-paper text-ink hover:bg-redact hover:text-paper transition-colors whitespace-nowrap"
            >
              start building →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
