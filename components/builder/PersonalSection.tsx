"use client";

import { ContactInfo } from "@/lib/types";
import { Field, TextArea, TextInput } from "./Fields";

export default function PersonalSection({
  contact,
  summary,
  onContactChange,
  onSummaryChange,
}: {
  contact: ContactInfo;
  summary: string;
  onContactChange: (c: ContactInfo) => void;
  onSummaryChange: (s: string) => void;
}) {
  const set = (k: keyof ContactInfo) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onContactChange({ ...contact, [k]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Full name">
          <TextInput
            value={contact.fullName}
            onChange={set("fullName")}
            placeholder="Jordan Rivera"
          />
        </Field>
        <Field label="Target job title">
          <TextInput
            value={contact.title}
            onChange={set("title")}
            placeholder="Senior Product Manager"
          />
        </Field>
        <Field label="Email">
          <TextInput
            type="email"
            value={contact.email}
            onChange={set("email")}
            placeholder="jordan@email.com"
          />
        </Field>
        <Field label="Phone">
          <TextInput
            value={contact.phone}
            onChange={set("phone")}
            placeholder="+1 555 123 4567"
          />
        </Field>
        <Field label="Location">
          <TextInput
            value={contact.location}
            onChange={set("location")}
            placeholder="Delhi, India"
          />
        </Field>
        <Field label="LinkedIn">
          <TextInput
            value={contact.linkedin}
            onChange={set("linkedin")}
            placeholder="linkedin.com/in/jordanrivera"
          />
        </Field>
        <Field label="Website / portfolio" hint="Optional">
          <TextInput
            value={contact.website}
            onChange={set("website")}
            placeholder="jordanrivera.dev"
          />
        </Field>
      </div>

      <Field
        label="Professional summary"
        hint="3–4 lines. Lead with your role, years of experience, and your strongest area of impact."
      >
        <TextArea
          rows={5}
          value={summary}
          onChange={(e) => onSummaryChange(e.target.value)}
          placeholder="Product manager with 6 years leading B2B SaaS teams from discovery to launch. Shipped features that grew retention 18% year over year..."
        />
      </Field>
    </div>
  );
}
