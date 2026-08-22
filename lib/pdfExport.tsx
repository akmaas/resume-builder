import { Document, Page, Text, View, StyleSheet, Font, pdf } from "@react-pdf/renderer";
import { ResumeData } from "./types";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10.5,
    fontFamily: "Helvetica",
    color: "#111111",
    lineHeight: 1.4,
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
  },
  title: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 2,
  },
  contactLine: {
    fontSize: 9,
    textAlign: "center",
    marginTop: 4,
    color: "#333333",
  },
  heading: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#111111",
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bold: { fontFamily: "Helvetica-Bold" },
  subtle: { fontSize: 9, color: "#444444" },
  entry: { marginBottom: 7 },
  bullet: { flexDirection: "row", marginTop: 2, paddingLeft: 10 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1 },
});

function Bullets({ items }: { items: string[] }) {
  const filtered = items.filter(Boolean);
  if (filtered.length === 0) return null;
  return (
    <>
      {filtered.map((b, i) => (
        <View style={styles.bullet} key={i}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{b}</Text>
        </View>
      ))}
    </>
  );
}

function ResumeDocument({ data }: { data: ResumeData }) {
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

  return (
    <Document title={`${contact.fullName || "Resume"} - Resume`}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{contact.fullName || "Your Name"}</Text>
        {contact.title ? <Text style={styles.title}>{contact.title}</Text> : null}
        {contactLine ? <Text style={styles.contactLine}>{contactLine}</Text> : null}

        {summary ? (
          <>
            <Text style={styles.heading}>Summary</Text>
            <Text>{summary}</Text>
          </>
        ) : null}

        {skills ? (
          <>
            <Text style={styles.heading}>Skills</Text>
            <Text>
              {skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .join("  ·  ")}
            </Text>
          </>
        ) : null}

        {experience.length > 0 ? (
          <>
            <Text style={styles.heading}>Experience</Text>
            {experience.map((e) => (
              <View style={styles.entry} key={e.id} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>
                    {e.role || "Job Title"}
                    {e.company ? `, ${e.company}` : ""}
                  </Text>
                  <Text>
                    {e.startDate}
                    {(e.startDate || e.endDate) && " - "}
                    {e.current ? "Present" : e.endDate}
                  </Text>
                </View>
                {e.location ? <Text style={styles.subtle}>{e.location}</Text> : null}
                <Bullets items={e.bullets} />
              </View>
            ))}
          </>
        ) : null}

        {education.length > 0 ? (
          <>
            <Text style={styles.heading}>Education</Text>
            {education.map((e) => (
              <View style={styles.entry} key={e.id} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.bold}>
                    {e.degree}
                    {e.field ? `, ${e.field}` : ""}
                  </Text>
                  <Text>
                    {e.startDate}
                    {(e.startDate || e.endDate) && " - "}
                    {e.endDate}
                  </Text>
                </View>
                <Text style={styles.subtle}>
                  {[e.school, e.location].filter(Boolean).join(", ")}
                </Text>
                {e.details ? <Text>{e.details}</Text> : null}
              </View>
            ))}
          </>
        ) : null}

        {projects.length > 0 ? (
          <>
            <Text style={styles.heading}>Projects</Text>
            {projects.map((p) => (
              <View style={styles.entry} key={p.id} wrap={false}>
                <Text style={styles.bold}>
                  {p.name}
                  {p.link ? ` — ${p.link}` : ""}
                </Text>
                <Bullets items={p.bullets} />
              </View>
            ))}
          </>
        ) : null}

        {certifications.length > 0 ? (
          <>
            <Text style={styles.heading}>Certifications</Text>
            {certifications.map((c) => (
              <View style={styles.row} key={c.id}>
                <Text>
                  {c.name}
                  {c.issuer ? ` — ${c.issuer}` : ""}
                </Text>
                <Text style={styles.subtle}>{c.date}</Text>
              </View>
            ))}
          </>
        ) : null}
      </Page>
    </Document>
  );
}

export async function exportResumeToPdfBlob(data: ResumeData): Promise<Blob> {
  return pdf(<ResumeDocument data={data} />).toBlob();
}
