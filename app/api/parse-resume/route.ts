import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const SCHEMA_INSTRUCTIONS = `You turn raw resume text into structured JSON. Output ONLY valid JSON — no markdown fences, no preamble, no commentary.

Match this exact shape (omit a field or use an empty string/array if the resume doesn't contain it — never invent information that isn't in the text):

{
  "contact": {
    "fullName": string,
    "title": string,
    "email": string,
    "phone": string,
    "location": string,
    "linkedin": string,
    "website": string
  },
  "summary": string,
  "skills": string,           // comma-separated list, pulled from any skills/tech section
  "experience": [
    {
      "company": string,
      "role": string,
      "location": string,
      "startDate": string,   // keep the original format from the resume, e.g. "Jan 2022"
      "endDate": string,     // empty string if current is true
      "current": boolean,
      "bullets": string[]    // one string per accomplishment/responsibility line
    }
  ],
  "education": [
    {
      "school": string,
      "degree": string,
      "field": string,
      "location": string,
      "startDate": string,
      "endDate": string,
      "details": string
    }
  ],
  "projects": [
    { "name": string, "link": string, "bullets": string[] }
  ],
  "certifications": [
    { "name": string, "issuer": string, "date": string }
  ]
}

Rules:
- Only use information present in the text. Do not fabricate dates, companies, or numbers.
- Keep bullet text close to the original wording — clean up obvious OCR/extraction artifacts (stray line breaks, repeated spaces) but don't rewrite the person's accomplishments.
- If the text is not actually a resume, return every field empty/blank as shown above.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "The server isn't configured with an ANTHROPIC_API_KEY yet. Add one in your hosting provider's environment variables.",
      },
      { status: 500 }
    );
  }

  let text: string;
  try {
    const body = await req.json();
    text = (body?.text ?? "").toString();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!text.trim()) {
    return NextResponse.json({ error: "No resume text provided." }, { status: 400 });
  }

  // Guard against extremely long input inflating cost/latency
  const trimmedText = text.slice(0, 20000);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 4000,
        system: SCHEMA_INSTRUCTIONS,
        messages: [
          {
            role: "user",
            content: `Resume text:\n\n${trimmedText}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return NextResponse.json(
        { error: "The AI service couldn't process this resume. Please try again." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const rawText: string = data?.content
      ?.map((block: { type: string; text?: string }) =>
        block.type === "text" ? block.text ?? "" : ""
      )
      .join("") ?? "";

    const cleaned = rawText.replace(/```json|```/g, "").trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse model output as JSON:", cleaned);
      return NextResponse.json(
        { error: "Couldn't read the AI's response. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ data: parsed });
  } catch (err) {
    console.error("parse-resume route error:", err);
    return NextResponse.json(
      { error: "Something went wrong reaching the AI service." },
      { status: 500 }
    );
  }
}
