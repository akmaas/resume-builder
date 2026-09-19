import Link from "next/link";
import { Service, services } from "@/lib/services";
import ScanMock from "@/components/ScanMock";

function ServiceCard({ service }: { service: Service }) {
  const isLive = service.status === "live";

  const content = (
    <div
      className={`group h-full flex flex-col border border-ink/15 bg-white transition-all ${
        isLive
          ? "hover:border-ink hover:shadow-[6px_6px_0_0_#14181C]"
          : "opacity-70"
      }`}
    >
      <div className="px-5 pt-5 flex items-center justify-between">
        <span className="font-mono text-[10.5px] tracking-widest text-ink-soft border border-line px-2 py-1">
          {service.tag}
        </span>
        {isLive ? (
          <span className="font-mono text-[10.5px] tracking-widest text-signal flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-signal inline-block" />
            LIVE
          </span>
        ) : (
          <span className="font-mono text-[10.5px] tracking-widest text-ink-soft">
            COMING SOON
          </span>
        )}
      </div>

      <div className="px-5 pt-4">
        {isLive && service.slug === "ats-resume-builder" ? (
          <div className="max-w-[220px] mx-auto scale-90 origin-top pointer-events-none">
            <ScanMock />
          </div>
        ) : isLive ? (
          <div className="h-[120px] border border-signal/30 bg-signal-dim flex items-center justify-center">
            <span className="font-mono text-[11px] text-signal tracking-widest">
              READY TO USE
            </span>
          </div>
        ) : (
          <div className="h-[120px] border border-dashed border-ink/20 flex items-center justify-center">
            <span className="font-mono text-[11px] text-ink-soft/50 tracking-widest">
              IN PROGRESS
            </span>
          </div>
        )}
      </div>

      <div className="px-5 pt-4 pb-5 flex flex-col flex-1">
        <h3 className="font-mono text-[16px] font-semibold">{service.name}</h3>
        <p className="text-[13px] text-ink-soft mt-1">{service.tagline}</p>
        <p className="text-[13.5px] leading-relaxed text-ink-soft mt-3 flex-1">
          {service.description}
        </p>
        <span
          className={`font-mono text-[13px] mt-4 inline-flex items-center gap-1.5 ${
            isLive
              ? "text-ink group-hover:text-scan"
              : "text-ink-soft/50"
          }`}
        >
          {isLive ? "start building" : "notify me"}
          {isLive && (
            <span className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          )}
        </span>
      </div>
    </div>
  );

  if (!isLive) {
    return <div className="h-full cursor-default">{content}</div>;
  }

  return (
    <Link href={service.href} className="h-full block">
      {content}
    </Link>
  );
}

export default function ServiceGrid() {
  return (
    <section id="services" className="max-w-6xl mx-auto px-6 py-14">
      <div className="flex items-baseline justify-between mb-8">
        <h2 className="font-mono text-sm tracking-widest text-ink-soft uppercase">
          Tools
        </h2>
        <span className="hidden sm:block font-mono text-[12px] text-ink-soft">
          {services.filter((s) => s.status === "live").length} live ·{" "}
          {services.filter((s) => s.status === "soon").length} in progress
        </span>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => (
          <ServiceCard key={s.slug} service={s} />
        ))}
      </div>
    </section>
  );
}
