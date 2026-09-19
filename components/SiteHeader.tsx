import Link from "next/link";
import AccountMenu from "@/components/AccountMenu";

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
        <nav className="flex items-center gap-4">
          <a
            href="/#services"
            className="hidden sm:inline font-mono text-[13px] text-ink-soft hover:text-ink transition-colors"
          >
            browse tools
          </a>
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
