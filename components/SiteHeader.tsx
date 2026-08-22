import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-2.5 h-2.5 bg-signal inline-block group-hover:animate-pulse" />
          <span className="font-mono text-[15px] font-semibold tracking-tight">
            passage
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          <a
            href="/#how-it-works"
            className="hidden sm:inline font-mono text-[13px] text-ink-soft hover:text-ink transition-colors"
          >
            how it works
          </a>
          <Link
            href="/builder"
            className="font-mono text-[13px] px-4 py-2 bg-ink text-paper hover:bg-scan transition-colors"
          >
            start building →
          </Link>
        </nav>
      </div>
    </header>
  );
}
