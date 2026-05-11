import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 503 }
    );
  }
  try {
    const body = (await request.json()) as {
      title?: string;
      notes?: { title: string; text: string | null }[];
    };
    const noteSummary = (body.notes ?? [])
      .map((n) => `# ${n.title}\n${(n.text ?? "").slice(0, 1500)}`)
      .join("\n\n")
      .slice(0, 8000);

    const { default: OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: [
        {
          role: "system",
          content:
            "You generate concise review questions for high school / college students. Reply ONLY as a JSON array of strings (questions). 8 to 12 items.",
        },
        {
          role: "user",
          content: `Title: ${body.title}\nSource notes:\n${noteSummary}`,
        },
      ],
    });
    const text = response.output_text ?? "[]";
    let questions: string[] = [];
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) questions = parsed.filter((q) => typeof q === "string");
    } catch {
      questions = text
        .split(/\n/)
        .map((s) => s.replace(/^[-\d.\s]+/, "").trim())
        .filter(Boolean);
    }
    return NextResponse.json({ questions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI error" },
      { status: 500 }
    );
  }
}
