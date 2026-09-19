import { ResumeData, emptyResume, newId } from "./types";

type ParsedExperience = Partial<Omit<ResumeData["experience"][number], "id">>;
type ParsedEducation = Partial<Omit<ResumeData["education"][number], "id">>;
type ParsedProject = Partial<Omit<ResumeData["projects"][number], "id">>;
type ParsedCertification = Partial<
  Omit<ResumeData["certifications"][number], "id">
>;

interface ParsedResume {
  contact?: Partial<ResumeData["contact"]>;
  summary?: string;
  skills?: string;
  experience?: ParsedExperience[];
  education?: ParsedEducation[];
  projects?: ParsedProject[];
  certifications?: ParsedCertification[];
}

export async function autoFillFromText(text: string): Promise<ResumeData> {
  const res = await fetch("/api/parse-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  const body = await res.json();

  if (!res.ok) {
    throw new Error(body?.error || "Couldn't auto-fill the form from this file.");
  }

  const parsed = body.data as ParsedResume;

  return normalizeParsedResume(parsed);
}

function normalizeParsedResume(parsed: ParsedResume): ResumeData {
  return {
    contact: { ...emptyResume.contact, ...parsed.contact },
    summary: parsed.summary ?? "",
    skills: parsed.skills ?? "",
    experience: (parsed.experience ?? []).map((e) => ({
      id: newId(),
      company: e.company ?? "",
      role: e.role ?? "",
      location: e.location ?? "",
      startDate: e.startDate ?? "",
      endDate: e.endDate ?? "",
      current: e.current ?? false,
      bullets: e.bullets ?? [],
    })),
    education: (parsed.education ?? []).map((e) => ({
      id: newId(),
      school: e.school ?? "",
      degree: e.degree ?? "",
      field: e.field ?? "",
      location: e.location ?? "",
      startDate: e.startDate ?? "",
      endDate: e.endDate ?? "",
      details: e.details ?? "",
    })),
    projects: (parsed.projects ?? []).map((p) => ({
      id: newId(),
      name: p.name ?? "",
      link: p.link ?? "",
      bullets: p.bullets ?? [],
    })),
    certifications: (parsed.certifications ?? []).map((c) => ({
      id: newId(),
      name: c.name ?? "",
      issuer: c.issuer ?? "",
      date: c.date ?? "",
    })),
  };
}
