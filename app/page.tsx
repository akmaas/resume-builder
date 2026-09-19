import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ServiceGrid from "@/components/ServiceGrid";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="max-w-6xl mx-auto px-6 pt-16 pb-4 text-center animate-fadein">
          <span className="font-mono text-[12px] tracking-widest text-redact uppercase">
            Free to start · No clutter · Built for actual use
          </span>
          <h1 className="font-mono text-[2.4rem] sm:text-[3rem] leading-[1.08] font-semibold tracking-tight mt-4 max-w-3xl mx-auto">
            One site, a growing set of small tools.
          </h1>
          <p className="text-[17px] leading-relaxed text-ink-soft mt-5 max-w-lg mx-auto">
            Resume building today. Job search and shopping tools on the way.
            Pick one below to get started.
          </p>
        </section>

        <ServiceGrid />
      </main>
      <SiteFooter />
    </>
  );
}
