import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { ResumeData } from "./types";

const HEADING_BORDER = {
  bottom: {
    color: "111111",
    space: 2,
    style: BorderStyle.SINGLE,
    size: 6,
  },
};

function heading(text: string): Paragraph {
  return new Paragraph({
    text: text.toUpperCase(),
    spacing: { before: 240, after: 80 },
    border: HEADING_BORDER,
    run: { bold: true, size: 20, font: "Arial" } as any,
  });
}

function bulletParagraphs(items: string[]): Paragraph[] {
  return items
    .filter(Boolean)
    .map(
      (b) =>
        new Paragraph({
          text: b,
          bullet: { level: 0 },
          spacing: { after: 20 },
        })
    );
}

export async function exportResumeToDocxBlob(data: ResumeData): Promise<Blob> {
  const { contact, summary, skills, experience, education, projects, certifications } =
    data;

  const contactLine = [
    contact.location,
    contact.phone,
    contact.email,
    contact.linkedin,
    contact.website,
  ]
    .filter(Boolean)
    .join("   |   ");

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: contact.fullName || "Your Name",
          bold: true,
          size: 32,
          font: "Arial",
        }),
      ],
    }),
  ];

  if (contact.title) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: contact.title, size: 22, font: "Arial" })],
      })
    );
  }

  if (contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: contactLine, size: 18, font: "Arial" })],
      })
    );
  }

  if (summary) {
    children.push(heading("Summary"));
    children.push(new Paragraph({ text: summary }));
  }

  if (skills) {
    children.push(heading("Skills"));
    children.push(
      new Paragraph({
        text: skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .join("  ·  "),
      })
    );
  }

  if (experience.length > 0) {
    children.push(heading("Experience"));
    experience.forEach((e) => {
      children.push(
        new Paragraph({
          spacing: { before: 120 },
          tabStops: [{ type: "right", position: 9350 }],
          children: [
            new TextRun({
              text: `${e.role || "Job Title"}${e.company ? `, ${e.company}` : ""}`,
              bold: true,
            }),
            new TextRun({
              text: `\t${e.startDate}${e.startDate || e.endDate ? " - " : ""}${
                e.current ? "Present" : e.endDate
              }`,
            }),
          ],
        })
      );
      if (e.location) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: e.location, italics: true, size: 18 })],
          })
        );
      }
      children.push(...bulletParagraphs(e.bullets));
    });
  }

  if (education.length > 0) {
    children.push(heading("Education"));
    education.forEach((e) => {
      children.push(
        new Paragraph({
          spacing: { before: 120 },
          tabStops: [{ type: "right", position: 9350 }],
          children: [
            new TextRun({
              text: `${e.degree}${e.field ? `, ${e.field}` : ""}`,
              bold: true,
            }),
            new TextRun({
              text: `\t${e.startDate}${e.startDate || e.endDate ? " - " : ""}${
                e.endDate
              }`,
            }),
          ],
        })
      );
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: [e.school, e.location].filter(Boolean).join(", "),
              italics: true,
              size: 18,
            }),
          ],
        })
      );
      if (e.details) {
        children.push(new Paragraph({ text: e.details }));
      }
    });
  }

  if (projects.length > 0) {
    children.push(heading("Projects"));
    projects.forEach((p) => {
      children.push(
        new Paragraph({
          spacing: { before: 120 },
          children: [
            new TextRun({ text: p.name, bold: true }),
            ...(p.link ? [new TextRun({ text: `  —  ${p.link}` })] : []),
          ],
        })
      );
      children.push(...bulletParagraphs(p.bullets));
    });
  }

  if (certifications.length > 0) {
    children.push(heading("Certifications"));
    certifications.forEach((c) => {
      children.push(
        new Paragraph({
          tabStops: [{ type: "right", position: 9350 }],
          children: [
            new TextRun({
              text: `${c.name}${c.issuer ? ` — ${c.issuer}` : ""}`,
            }),
            new TextRun({ text: `\t${c.date}` }),
          ],
        })
      );
    });
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Arial", size: 21 },
        },
      },
    },
    sections: [{ properties: {}, children }],
  });

  return Packer.toBlob(doc);
}
