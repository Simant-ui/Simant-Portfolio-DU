import { NextResponse } from "next/server";
import { z } from "zod";
import { getOpenAIClient, getAIModel, isAIConfigured, safeJsonParse } from "@/lib/openai";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { AiUsageModel } from "@/models";

const promptSchema = z.object({
  prompt: z.string().trim().min(5, "Describe the resume design you want.").max(1000),
});

const designOutputSchema = z.object({
  templateId: z.enum([
    "minimal-professional",
    "modern-executive",
    "classic-corporate",
    "ats-essential",
    "creative-designer",
    "software-engineer",
    "student-starter",
    "elegant-professional",
    "business-leader",
    "modern-two-column",
    "academic-cv",
    "premium-monochrome",
    "finance-accounting",
    "marketing-sales",
    "international-professional",
  ]),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#7C3AED"),
  fontFamily: z.enum(["Inter", "Space Grotesk", "Georgia", "Noto Sans Devanagari"]).default("Inter"),
  fontSize: z.enum(["compact", "normal", "comfortable"]).default("normal"),
  lineSpacing: z.enum(["tight", "normal", "relaxed"]).default("normal"),
  pageMargin: z.enum(["narrow", "normal", "wide"]).default("normal"),
  showPhoto: z.boolean().default(false),
  rationale: z.string().optional().default(""),
});

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`aitpl:${ip}`, 15, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit reached. Please try shortly." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = promptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid prompt." }, { status: 400 });
    }

    if (!isAIConfigured()) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured. Customize template colors and fonts manually." },
        { status: 503 }
      );
    }

    const client = getOpenAIClient();
    if (!client) {
      return NextResponse.json({ error: "AI service unavailable." }, { status: 503 });
    }

    const model = getAIModel();
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a resume template design engine. Map the user's design request into SAFE structured JSON using ONLY the allowed enum values. NEVER output HTML, CSS, or JS.
Allowed templateId: minimal-professional, modern-executive, classic-corporate, ats-essential, creative-designer, software-engineer, student-starter, elegant-professional, business-leader, modern-two-column, academic-cv, premium-monochrome, finance-accounting, marketing-sales, international-professional.
Allowed fontFamily: Inter, Space Grotesk, Georgia, Noto Sans Devanagari.
Allowed fontSize: compact, normal, comfortable.
Allowed lineSpacing: tight, normal, relaxed.
Allowed pageMargin: narrow, normal, wide.
Return JSON: { "templateId": "...", "accentColor": "#RRGGBB", "fontFamily": "...", "fontSize": "...", "lineSpacing": "...", "pageMargin": "...", "showPhoto": boolean, "rationale": "1 short sentence explaining the design choice." }`,
        },
        { role: "user", content: parsed.data.prompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const candidate = safeJsonParse<unknown>(raw);
    const validated = designOutputSchema.safeParse(candidate);

    if (isDatabaseConfigured()) {
      connectDB()
        .then(() =>
          AiUsageModel.create({
            action: "template:design",
            model,
            success: validated.success,
            tokensUsed: completion.usage?.total_tokens || 0,
          })
        )
        .catch(() => {});
    }

    if (!validated.success) {
      return NextResponse.json(
        { error: "Could not produce a valid design configuration. Try describing the style more simply." },
        { status: 502 }
      );
    }

    return NextResponse.json({ design: validated.data });
  } catch (err) {
    console.error("AI template design error:", err);
    return NextResponse.json(
      { error: "AI Template Designer failed. Manual template customization remains available." },
      { status: 500 }
    );
  }
}
