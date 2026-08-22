export default function SiteFooter() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-mono text-[12px] text-ink-soft">
          passage — built for a clean pass through the parser, not the person.
        </p>
        <p className="font-mono text-[12px] text-ink-soft">
          your data stays in your browser. nothing is uploaded to a server.
        </p>
      </div>
    </footer>
  );
}
