"use client";

import { useState } from "react";
import { saveAs } from "file-saver";
import { ResumeData } from "@/lib/types";

function slug(name: string) {
  return (name || "resume")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function ExportBar({ data }: { data: ResumeData }) {
  const [busy, setBusy] = useState<"pdf" | "docx" | null>(null);

  const downloadPdf = async () => {
    setBusy("pdf");
    try {
      const { exportResumeToPdfBlob } = await import("@/lib/pdfExport");
      const blob = await exportResumeToPdfBlob(data);
      saveAs(blob, `${slug(data.contact.fullName)}-resume.pdf`);
    } finally {
      setBusy(null);
    }
  };

  const downloadDocx = async () => {
    setBusy("docx");
    try {
      const { exportResumeToDocxBlob } = await import("@/lib/docxExport");
      const blob = await exportResumeToDocxBlob(data);
      saveAs(blob, `${slug(data.contact.fullName)}-resume.docx`);
    } finally {
      setBusy(null);
    }
  };

  const hasName = Boolean(data.contact.fullName);

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={downloadPdf}
        disabled={busy !== null}
        className="font-mono text-[13px] px-5 py-3 bg-ink text-paper hover:bg-scan transition-colors disabled:opacity-50"
      >
        {busy === "pdf" ? "building pdf…" : "download pdf ↓"}
      </button>
      <button
        onClick={downloadDocx}
        disabled={busy !== null}
        className="font-mono text-[13px] px-5 py-3 border border-ink hover:border-scan hover:text-scan transition-colors disabled:opacity-50"
      >
        {busy === "docx" ? "building docx…" : "download .docx ↓"}
      </button>
      {!hasName && (
        <p className="font-mono text-[11px] text-ink-soft/70 mt-1">
          add your name to enable a proper filename
        </p>
      )}
    </div>
  );
}
