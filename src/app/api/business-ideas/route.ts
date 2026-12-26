import { NextResponse } from "next/server";
import { businessIdeaSchema } from "@/lib/crm-validation";
import { connectDB } from "@/lib/db";
import { BusinessIdeaModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification, recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`idea:${ip}`, 8, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = businessIdeaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your submission fields." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "IDEA-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("IDEA");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const doc = await BusinessIdeaModel.create({
      ...payload,
      referenceId,
      status: "New",
      priority: "Normal",
      isRead: false,
    });

    await Promise.all([
      recordAdminNotification({
        title: "New Business Idea Submitted",
        description: `${payload.fullName} pitched "${payload.ideaTitle}" (${payload.category})`,
        type: "idea",
        referenceId,
        href: `/admin/submissions?ref=${referenceId}`,
      }),
      recordAudit({
        action: "submission_created",
        entityType: "businessIdeas",
        entityId: referenceId,
        actor: payload.email,
        details: `Business idea "${payload.ideaTitle}" submitted.`,
      }),
      logEmailAttempt({
        to: payload.email,
        subject: "Your Submission Has Been Received — Simant Shrestha",
        referenceId,
        kind: "visitor_confirm",
      }),
      process.env.ADMIN_EMAIL
        ? logEmailAttempt({
            to: process.env.ADMIN_EMAIL,
            subject: `[${referenceId}] New Business Idea: ${payload.ideaTitle}`,
            referenceId,
            kind: "admin_alert",
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json(
      {
        success: true,
        referenceId,
        category: payload.category,
        status: "New",
        email: payload.email,
        submittedAt: doc.createdAt || new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Business idea POST error:", err);
    return NextResponse.json(
      { error: "Unable to save your business idea right now. Please try again." },
      { status: 500 }
    );
  }
}
