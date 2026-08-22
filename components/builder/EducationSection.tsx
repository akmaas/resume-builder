"use client";

import { EducationEntry, newId } from "@/lib/types";
import { AddButton, Field, SectionCard, TextInput } from "./Fields";

export default function EducationSection({
  items,
  onChange,
}: {
  items: EducationEntry[];
  onChange: (items: EducationEntry[]) => void;
}) {
  const update = (id: string, patch: Partial<EducationEntry>) =>
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const remove = (id: string) => onChange(items.filter((it) => it.id !== id));

  const add = () =>
    onChange([
      ...items,
      {
        id: newId(),
        school: "",
        degree: "",
        field: "",
        location: "",
        startDate: "",
        endDate: "",
        details: "",
      },
    ]);

  return (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <SectionCard
          key={it.id}
          title="Education"
          index={idx}
          onRemove={() => remove(it.id)}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="School">
              <TextInput
                value={it.school}
                onChange={(e) => update(it.id, { school: e.target.value })}
                placeholder="University of Delhi"
              />
            </Field>
            <Field label="Degree">
              <TextInput
                value={it.degree}
                onChange={(e) => update(it.id, { degree: e.target.value })}
                placeholder="Bachelor of Technology"
              />
            </Field>
            <Field label="Field of study">
              <TextInput
                value={it.field}
                onChange={(e) => update(it.id, { field: e.target.value })}
                placeholder="Computer Science"
              />
            </Field>
            <Field label="Location">
              <TextInput
                value={it.location}
                onChange={(e) => update(it.id, { location: e.target.value })}
                placeholder="Delhi, India"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3 sm:col-span-2">
              <Field label="Start">
                <TextInput
                  value={it.startDate}
                  onChange={(e) => update(it.id, { startDate: e.target.value })}
                  placeholder="2016"
                />
              </Field>
              <Field label="End">
                <TextInput
                  value={it.endDate}
                  onChange={(e) => update(it.id, { endDate: e.target.value })}
                  placeholder="2020"
                />
              </Field>
            </div>
          </div>
          <Field label="Details" hint="Optional — honors, GPA, relevant coursework">
            <TextInput
              value={it.details}
              onChange={(e) => update(it.id, { details: e.target.value })}
              placeholder="Graduated with honors"
            />
          </Field>
        </SectionCard>
      ))}
      <AddButton onClick={add}>+ add education</AddButton>
    </div>
  );
}
