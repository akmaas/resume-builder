export interface Service {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  href: string;
  status: "live" | "soon";
  tag: string; // short category label, e.g. "RESUME"
}

export const services: Service[] = [
  {
    slug: "ats-resume-builder",
    name: "ATS Resume Builder",
    tagline: "Build a resume that clears the scan",
    description:
      "Fill in your details, or upload an existing resume to pull from. Export a clean, single-column resume as a real text-based PDF or Word file.",
    href: "/builder",
    status: "live",
    tag: "RESUME",
  },
  {
    slug: "job-search",
    name: "Job Search",
    tagline: "Openings that match what you actually want",
    description:
      "Search and filter listings from multiple sources in one place, with the roles that fit your resume surfaced first.",
    href: "#",
    status: "soon",
    tag: "JOBS",
  },
  {
    slug: "shopping",
    name: "Deal Finder",
    tagline: "Track prices, catch drops",
    description:
      "Watch products across stores and get notified when the price actually drops, instead of checking manually.",
    href: "#",
    status: "soon",
    tag: "SHOPPING",
  },
  {
    slug: "cover-letter-writer",
    name: "Cover Letter Writer",
    tagline: "Match your letter to the job posting",
    description:
      "Turn your resume and a job description into a tailored cover letter in the same clean, professional format.",
    href: "#",
    status: "soon",
    tag: "COVER LETTER",
  },
  {
    slug: "interview-prep",
    name: "Interview Prep",
    tagline: "Practice the questions you'll actually get",
    description:
      "Generate likely interview questions from a job posting and get feedback on how you'd answer them.",
    href: "#",
    status: "soon",
    tag: "INTERVIEW",
  },
];
