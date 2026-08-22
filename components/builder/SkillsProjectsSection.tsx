"use client";

import {
  CertificationEntry,
  ProjectEntry,
  newId,
} from "@/lib/types";
import { AddButton, Field, SectionCard, TextArea, TextInput } from "./Fields";

export function SkillsForm({
  skills,
  onChange,
}: {
  skills: string;
  onChange: (s: string) => void;
}) {
  return (
    <Field
      label="Skills"
      hint="Comma-separated. Pull exact phrases from the job posting (e.g. 'SQL' not 'databases') — ATS keyword matching is usually literal."
    >
      <TextArea
        rows={3}
        value={skills}
        onChange={(e) => onChange(e.target.value)}
        placeholder="SQL, Python, Stakeholder Management, A/B Testing, Roadmapping, Figma"
      />
    </Field>
  );
}

export function ProjectsSection({
  items,
  onChange,
}: {
  items: ProjectEntry[];
  onChange: (items: ProjectEntry[]) => void;
}) {
  const update = (id: string, patch: Partial<ProjectEntry>) =>
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const remove = (id: string) => onChange(items.filter((it) => it.id !== id));
  const add = () =>
    onChange([...items, { id: newId(), name: "", link: "", bullets: [] }]);

  return (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <SectionCard
          key={it.id}
          title="Project"
          index={idx}
          onRemove={() => remove(it.id)}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Project name">
              <TextInput
                value={it.name}
                onChange={(e) => update(it.id, { name: e.target.value })}
                placeholder="Internal analytics dashboard"
              />
            </Field>
            <Field label="Link" hint="Optional">
              <TextInput
                value={it.link}
                onChange={(e) => update(it.id, { link: e.target.value })}
                placeholder="github.com/you/project"
              />
            </Field>
          </div>
          <Field label="Details" hint="One line per point">
            <TextArea
              rows={3}
              value={it.bullets.join("\n")}
              onChange={(e) => update(it.id, { bullets: e.target.value.split("\n") })}
              placeholder="Built a self-serve reporting tool used by 40+ internal teams"
            />
          </Field>
        </SectionCard>
      ))}
      <AddButton onClick={add}>+ add a project</AddButton>
    </div>
  );
}

export function CertificationsSection({
  items,
  onChange,
}: {
  items: CertificationEntry[];
  onChange: (items: CertificationEntry[]) => void;
}) {
  const update = (id: string, patch: Partial<CertificationEntry>) =>
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  const remove = (id: string) => onChange(items.filter((it) => it.id !== id));
  const add = () =>
    onChange([...items, { id: newId(), name: "", issuer: "", date: "" }]);

  return (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <SectionCard
          key={it.id}
          title="Certification"
          index={idx}
          onRemove={() => remove(it.id)}
        >
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Name">
              <TextInput
                value={it.name}
                onChange={(e) => update(it.id, { name: e.target.value })}
                placeholder="AWS Certified Solutions Architect"
              />
            </Field>
            <Field label="Issuer">
              <TextInput
                value={it.issuer}
                onChange={(e) => update(it.id, { issuer: e.target.value })}
                placeholder="Amazon Web Services"
              />
            </Field>
            <Field label="Date">
              <TextInput
                value={it.date}
                onChange={(e) => update(it.id, { date: e.target.value })}
                placeholder="2023"
              />
            </Field>
          </div>
        </SectionCard>
      ))}
      <AddButton onClick={add}>+ add a certification</AddButton>
    </div>
  );
}
