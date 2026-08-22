"use client";

import { ExperienceEntry, newId } from "@/lib/types";
import { AddButton, Field, SectionCard, TextArea, TextInput } from "./Fields";

export default function ExperienceSection({
  items,
  onChange,
}: {
  items: ExperienceEntry[];
  onChange: (items: ExperienceEntry[]) => void;
}) {
  const update = (id: string, patch: Partial<ExperienceEntry>) =>
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const remove = (id: string) => onChange(items.filter((it) => it.id !== id));

  const add = () =>
    onChange([
      ...items,
      {
        id: newId(),
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: [],
      },
    ]);

  return (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <SectionCard
          key={it.id}
          title="Role"
          index={idx}
          onRemove={() => remove(it.id)}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Company">
              <TextInput
                value={it.company}
                onChange={(e) => update(it.id, { company: e.target.value })}
                placeholder="Acme Corp"
              />
            </Field>
            <Field label="Job title">
              <TextInput
                value={it.role}
                onChange={(e) => update(it.id, { role: e.target.value })}
                placeholder="Product Manager"
              />
            </Field>
            <Field label="Location">
              <TextInput
                value={it.location}
                onChange={(e) => update(it.id, { location: e.target.value })}
                placeholder="Remote"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start">
                <TextInput
                  value={it.startDate}
                  onChange={(e) => update(it.id, { startDate: e.target.value })}
                  placeholder="Jan 2022"
                />
              </Field>
              <Field label="End">
                <TextInput
                  value={it.endDate}
                  onChange={(e) => update(it.id, { endDate: e.target.value })}
                  placeholder="Present"
                  disabled={it.current}
                />
              </Field>
            </div>
          </div>
          <label className="flex items-center gap-2 font-mono text-[12px] text-ink-soft">
            <input
              type="checkbox"
              checked={it.current}
              onChange={(e) =>
                update(it.id, {
                  current: e.target.checked,
                  endDate: e.target.checked ? "Present" : it.endDate,
                })
              }
            />
            I currently work here
          </label>
          <Field
            label="Accomplishments"
            hint="One per line. Start each with a strong verb and include a number where you can — the words that match the job posting matter most here."
          >
            <TextArea
              rows={4}
              value={it.bullets.join("\n")}
              onChange={(e) =>
                update(it.id, {
                  bullets: e.target.value.split("\n"),
                })
              }
              placeholder={
                "Led a team of 5 engineers to launch a new billing flow, cutting checkout time 22%\nOwned roadmap for the analytics dashboard, growing weekly active use 3x"
              }
            />
          </Field>
        </SectionCard>
      ))}
      <AddButton onClick={add}>+ add a role</AddButton>
    </div>
  );
}
