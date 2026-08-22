"use client";

import { ResumeData } from "@/lib/types";

function SectionHeading({ children }: { children: string }) {
  return (
    <h2 className="text-[12px] font-bold tracking-widest uppercase border-b border-ink pb-1 mb-2 mt-5">
      {children}
    </h2>
  );
}

export default function ResumePreview({ data }: { data: ResumeData }) {
  const { contact, summary, skills, experience, education, projects, certifications } =
    data;

  const hasContent =
    contact.fullName ||
    summary ||
    skills ||
    experience.length ||
    education.length ||
    projects.length ||
    certifications.length;

  return (
    <div
      id="resume-preview"
      className="bg-white text-[#111] shadow-[6px_6px_0_0_#14181C] border border-ink/10 px-10 py-10 text-[13px] leading-snug font-[Arial,Helvetica,sans-serif] min-h-[600px]"
    >
      {!hasContent ? (
        <div className="h-full flex items-center justify-center py-24">
          <p className="font-mono text-[13px] text-ink-soft/60 text-center max-w-xs">
            Your resume preview will build itself here as you fill in the
            form.
          </p>
        </div>
      ) : (
        <>
          <div className="text-center mb-1">
            <h1 className="text-[20px] font-bold tracking-wide">
              {contact.fullName || "Your Name"}
            </h1>
            {contact.title && (
              <p className="text-[13px] mt-0.5">{contact.title}</p>
            )}
            <p className="text-[11.5px] text-[#333] mt-1">
              {[
                contact.location,
                contact.phone,
                contact.email,
                contact.linkedin,
                contact.website,
              ]
                .filter(Boolean)
                .join("  |  ")}
            </p>
          </div>

          {summary && (
            <>
              <SectionHeading>Summary</SectionHeading>
              <p>{summary}</p>
            </>
          )}

          {skills && (
            <>
              <SectionHeading>Skills</SectionHeading>
              <p>
                {skills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </>
          )}

          {experience.length > 0 && (
            <>
              <SectionHeading>Experience</SectionHeading>
              <div className="space-y-3">
                {experience.map((e) => (
                  <div key={e.id}>
                    <div className="flex justify-between font-bold">
                      <span>
                        {e.role || "Job Title"}
                        {e.company ? `, ${e.company}` : ""}
                      </span>
                      <span className="font-normal whitespace-nowrap ml-3">
                        {e.startDate}
                        {(e.startDate || e.endDate) && " – "}
                        {e.current ? "Present" : e.endDate}
                      </span>
                    </div>
                    {e.location && (
                      <div className="text-[11.5px] text-[#444]">
                        {e.location}
                      </div>
                    )}
                    {e.bullets.filter(Boolean).length > 0 && (
                      <ul className="list-disc list-outside ml-4 mt-1 space-y-0.5">
                        {e.bullets.filter(Boolean).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {education.length > 0 && (
            <>
              <SectionHeading>Education</SectionHeading>
              <div className="space-y-2">
                {education.map((e) => (
                  <div key={e.id}>
                    <div className="flex justify-between font-bold">
                      <span>
                        {e.degree}
                        {e.field ? `, ${e.field}` : ""}
                      </span>
                      <span className="font-normal whitespace-nowrap ml-3">
                        {e.startDate}
                        {(e.startDate || e.endDate) && " – "}
                        {e.endDate}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#444]">
                      {[e.school, e.location].filter(Boolean).join(", ")}
                    </div>
                    {e.details && <p className="text-[12px]">{e.details}</p>}
                  </div>
                ))}
              </div>
            </>
          )}

          {projects.length > 0 && (
            <>
              <SectionHeading>Projects</SectionHeading>
              <div className="space-y-2">
                {projects.map((p) => (
                  <div key={p.id}>
                    <div className="font-bold">
                      {p.name}
                      {p.link && (
                        <span className="font-normal text-[11.5px]">
                          {" "}
                          — {p.link}
                        </span>
                      )}
                    </div>
                    {p.bullets.filter(Boolean).length > 0 && (
                      <ul className="list-disc list-outside ml-4 mt-1 space-y-0.5">
                        {p.bullets.filter(Boolean).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {certifications.length > 0 && (
            <>
              <SectionHeading>Certifications</SectionHeading>
              <div className="space-y-1">
                {certifications.map((c) => (
                  <div key={c.id} className="flex justify-between">
                    <span>
                      {c.name}
                      {c.issuer ? ` — ${c.issuer}` : ""}
                    </span>
                    <span className="text-[11.5px]">{c.date}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
