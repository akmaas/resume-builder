"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ResumeData, emptyResume } from "@/lib/types";
import PersonalSection from "@/components/builder/PersonalSection";
import ExperienceSection from "@/components/builder/ExperienceSection";
import EducationSection from "@/components/builder/EducationSection";
import {
  CertificationsSection,
  ProjectsSection,
  SkillsForm,
} from "@/components/builder/SkillsProjectsSection";
import UploadPanel from "@/components/builder/UploadPanel";
import ResumePreview from "@/components/builder/ResumePreview";
import ExportBar from "@/components/builder/ExportBar";
import { autoFillFromText } from "@/lib/autofill";
import AccountMenu from "@/components/AccountMenu";
import Steps from "@/components/Steps";
import FeatureGrid from "@/components/FeatureGrid";

const STORAGE_KEY = "passage-resume-data";

const TABS = [
  "Personal",
  "Experience",
  "Education",
  "Skills",
  "Projects",
  "Certifications",
] as const;
type Tab = (typeof TABS)[number];

export default function BuilderPage() {
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [tab, setTab] = useState<Tab>("Personal");
  const [loaded, setLoaded] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData(JSON.parse(raw));
    } catch {
      // ignore corrupted local storage
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, loaded]);

  const handleAutoFill = async (text: string) => {
    const filled = await autoFillFromText(text);
    setData(filled);
    setTab("Personal");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-signal inline-block" />
            <span className="font-mono text-[15px] font-semibold tracking-tight">
              passage
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowIntro((v) => !v)}
              className="font-mono text-[12px] text-ink-soft hover:text-ink transition-colors"
            >
              how it works
            </button>
            <span className="font-mono text-[12px] text-ink-soft hidden md:inline">
              saved automatically in this browser
            </span>
            <AccountMenu />
          </div>
        </div>
      </header>

      {showIntro && (
        <div className="border-b border-line bg-paper-dim/30 animate-fadein">
          <Steps />
          <FeatureGrid />
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full px-6 py-8 grid lg:grid-cols-[1fr_420px] gap-10 flex-1">
        <div className="space-y-6 min-w-0">
          <UploadPanel onAutoFill={handleAutoFill} />

          <div className="flex flex-wrap gap-1 border-b border-line">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`font-mono text-[12.5px] px-4 py-2.5 -mb-px border-b-2 transition-colors ${
                  tab === t
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="animate-fadein" key={tab}>
            {tab === "Personal" && (
              <PersonalSection
                contact={data.contact}
                summary={data.summary}
                onContactChange={(contact) => setData({ ...data, contact })}
                onSummaryChange={(summary) => setData({ ...data, summary })}
              />
            )}
            {tab === "Experience" && (
              <ExperienceSection
                items={data.experience}
                onChange={(experience) => setData({ ...data, experience })}
              />
            )}
            {tab === "Education" && (
              <EducationSection
                items={data.education}
                onChange={(education) => setData({ ...data, education })}
              />
            )}
            {tab === "Skills" && (
              <SkillsForm
                skills={data.skills}
                onChange={(skills) => setData({ ...data, skills })}
              />
            )}
            {tab === "Projects" && (
              <ProjectsSection
                items={data.projects}
                onChange={(projects) => setData({ ...data, projects })}
              />
            )}
            {tab === "Certifications" && (
              <CertificationsSection
                items={data.certifications}
                onChange={(certifications) => setData({ ...data, certifications })}
              />
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-8 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-widest text-ink-soft uppercase">
              Live preview
            </span>
          </div>
          <div className="max-h-[65vh] overflow-y-auto">
            <ResumePreview data={data} />
          </div>
          <ExportBar data={data} />
        </aside>
      </main>
    </div>
  );
}
