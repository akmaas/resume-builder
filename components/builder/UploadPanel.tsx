"use client";

import { useRef, useState } from "react";
import { extractTextFromFile } from "@/lib/parseFile";

export default function UploadPanel({
  onAutoFill,
}: {
  onAutoFill: (text: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [copied, setCopied] = useState(false);
  const [autoFillStatus, setAutoFillStatus] = useState<
    "idle" | "loading" | "done" | "error"
  >("idle");
  const [autoFillError, setAutoFillError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setStatus("loading");
    setError("");
    setFileName(file.name);
    try {
      const extracted = await extractTextFromFile(file);
      setText(extracted);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that file.");
      setStatus("error");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const runAutoFill = async () => {
    setAutoFillStatus("loading");
    setAutoFillError("");
    try {
      await onAutoFill(text);
      setAutoFillStatus("done");
    } catch (e) {
      setAutoFillError(
        e instanceof Error ? e.message : "Couldn't auto-fill the form."
      );
      setAutoFillStatus("error");
    }
  };

  return (
    <div className="border border-line bg-paper-dim/40">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 font-mono text-[13px] font-semibold"
      >
        <span>Already have a resume? Upload it for reference</span>
        <span className="text-ink-soft">{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4">
          <p className="text-[13.5px] text-ink-soft leading-relaxed">
            We&apos;ll pull the raw text out of your file so you can copy the
            parts you want into the form on the left. Nothing is uploaded to
            a server — the file is read entirely in your browser.
          </p>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className="border border-dashed border-ink/30 hover:border-scan cursor-pointer transition-colors px-6 py-8 text-center"
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <p className="font-mono text-[13px] text-ink-soft">
              drop a .pdf or .docx here, or click to choose a file
            </p>
          </div>

          {status === "loading" && (
            <p className="font-mono text-[13px] text-scan">
              reading {fileName}…
            </p>
          )}

          {status === "error" && (
            <p className="font-mono text-[13px] text-redact">{error}</p>
          )}

          {status === "done" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] text-ink-soft">
                  extracted from {fileName}
                </span>
                <button
                  type="button"
                  onClick={copy}
                  className="font-mono text-[12px] text-scan hover:underline"
                >
                  {copied ? "copied ✓" : "copy all text"}
                </button>
              </div>
              <textarea
                readOnly
                value={text}
                rows={10}
                className="w-full border border-line bg-white px-3 py-2.5 text-[13px] leading-relaxed text-ink-soft font-mono"
              />

              <div className="border-t border-line pt-3 space-y-2">
                <button
                  type="button"
                  onClick={runAutoFill}
                  disabled={autoFillStatus === "loading"}
                  className="font-mono text-[13px] px-4 py-2.5 bg-signal text-paper hover:opacity-90 transition-opacity disabled:opacity-50 w-full"
                >
                  {autoFillStatus === "loading"
                    ? "reading your resume…"
                    : "✨ auto-fill the form with AI"}
                </button>
                <p className="text-[12px] text-ink-soft/70 leading-relaxed">
                  This sends the extracted text to Claude to sort it into the
                  form fields below — review everything after, since AI can
                  misread details. This replaces what&apos;s currently in the
                  form.
                </p>
                {autoFillStatus === "done" && (
                  <p className="font-mono text-[12px] text-signal">
                    done — check the tabs below and fix anything that&apos;s off.
                  </p>
                )}
                {autoFillStatus === "error" && (
                  <p className="font-mono text-[12px] text-redact">
                    {autoFillError}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
