"use client";

import { ReactNode } from "react";

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[11px] tracking-widest text-ink-soft uppercase block mb-1.5">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-[12px] text-ink-soft/70 mt-1">{hint}</span>
      )}
    </label>
  );
}

const baseInput =
  "w-full border border-line bg-white px-3 py-2.5 text-[14.5px] text-ink placeholder:text-ink-soft/50 focus:border-scan focus:outline-none transition-colors";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${baseInput} ${props.className ?? ""}`} />;
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  return (
    <textarea
      {...props}
      className={`${baseInput} resize-y leading-relaxed ${props.className ?? ""}`}
    />
  );
}

export function SectionCard({
  title,
  index,
  onRemove,
  children,
}: {
  title: string;
  index?: number;
  onRemove?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border border-line bg-paper-dim/40 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[12px] font-semibold text-ink-soft">
          {title}
          {typeof index === "number" ? ` ${index + 1}` : ""}
        </span>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="font-mono text-[11px] text-redact hover:underline"
          >
            remove
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function AddButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-mono text-[13px] px-4 py-2.5 border border-dashed border-ink/30 text-ink-soft hover:border-scan hover:text-scan transition-colors w-full text-center"
    >
      {children}
    </button>
  );
}
