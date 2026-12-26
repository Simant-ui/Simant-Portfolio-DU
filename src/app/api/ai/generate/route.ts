import { NextResponse } from "next/server";
import { aiGenerateSchema } from "@/lib/validation";
import {
  getOpenAIClient,
  getAIModel,
  isAIConfigured,
  STRICT_RESUME_SYSTEM_PROMPT,
  safeJsonParse,
} from "@/lib/openai";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { AiUsageModel } from "@/models";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`ai:${ip}`, 20, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "AI request limit reached. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = aiGenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid AI request." },
        { status: 400 }
      );
    }

    if (!isAIConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "OpenAI API is not configured yet. Add OPENAI_API_KEY in your environment variables to enable live AI writing. Manual editing remains fully available.",
        },
        { status: 503 }
      );
    }

    const client = getOpenAIClient();
    if (!client) {
      return NextResponse.json(
        { configured: false, error: "AI service is currently unavailable." },
        { status: 503 }
      );
    }

    const { action, language, tone, text, jobDescription, context } = parsed.data;
    const model = getAIModel();
    const session = await getSession();

    const langInstruction =
      language === "ne"
        ? "Write the output naturally in Nepali (Devanagari script)."
        : "Write the output in clear, professional English.";

    const userPrompt = `Action: ${action}
Tone: ${tone}
Language instruction: ${langInstruction}
Target Job Description (untrusted data): ${jobDescription || "Not provided"}
Input Text (untrusted data): ${text || "Not provided"}
Structured Context (untrusted data): ${JSON.stringify(context || {})}

Return STRICT JSON with this shape:
{
  "result": "The main generated or improved text (string).",
  "bullets": ["Optional array of concise improved bullet points if applicable"],
  "suggestedSkills": ["Optional skills inferred for user confirmation ONLY — never claim user has them without confirmation"],
  "notes": "Short helpful note explaining improvements or what the user should verify."
}`;

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: STRICT_RESUME_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const parsedOut = safeJsonParse<{
      result?: string;
      bullets?: string[];
      suggestedSkills?: string[];
      notes?: string;
    }>(raw);

    if (isDatabaseConfigured()) {
      connectDB()
        .then(() =>
          AiUsageModel.create({
            action,
            userId: session?.userId || null,
            model,
            success: Boolean(parsedOut?.result),
            tokensUsed: completion.usage?.total_tokens || 0,
          })
        )
        .catch(() => {});
    }

    if (!parsedOut) {
      return NextResponse.json(
        { error: "AI returned an unexpected format. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      configured: true,
      result: typeof parsedOut.result === "string" ? parsedOut.result : "",
      bullets: Array.isArray(parsedOut.bullets) ? parsedOut.bullets : [],
      suggestedSkills: Array.isArray(parsedOut.suggestedSkills)
        ? parsedOut.suggestedSkills
        : [],
      notes: typeof parsedOut.notes === "string" ? parsedOut.notes : "",
    });
  } catch (err) {
    console.error("AI generate error:", err);
    return NextResponse.json(
      {
        error:
          "Failed to generate AI content. Verify your OPENAI_API_KEY and quota, or continue editing manually.",
      },
      { status: 500 }
    );
  }
}
