export default function SiteFooter() {
  return (
    <footer className="border-t border-line mt-12">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="font-mono text-[12px] text-ink-soft">
          passage — small tools, built to actually work.
        </p>
        <p className="font-mono text-[12px] text-ink-soft">
          free tools run in your browser — log in only if you want to save your progress.
        </p>
      </div>
    </footer>
  );
}
