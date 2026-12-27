import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  detectUrgentSafety,
  problemSubmissionSchema,
} from "@/lib/problem-constants";
import {
  ProblemActivityLogModel,
  ProblemSubmissionModel,
} from "@/models/problems";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`problem:${ip}`, 8, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = problemSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check your submission fields." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "PRB-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("PRB");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const urgentSafetyFlag = detectUrgentSafety(`${payload.title} ${payload.description}`);
    const now = new Date();

    await ProblemSubmissionModel.create({
      ...payload,
      fullName: payload.fullName?.trim() || "Anonymous",
      referenceId,
      urgentSafetyFlag,
      priority: urgentSafetyFlag ? "Urgent Review" : "Normal",
      status: "New",
      isRead: false,
    });

    await ProblemActivityLogModel.create({
      referenceId,
      action: "submission_received",
      actor: "Public Visitor",
      details: urgentSafetyFlag
        ? "Problem submitted (flagged for urgent safety review)."
        : `Problem submitted under category "${payload.category}".`,
    });

    await recordAdminNotification({
      title: urgentSafetyFlag ? "URGENT Problem Submission" : "New Problem Submission",
      description: `${referenceId} — ${payload.category}`,
      type: "system",
      referenceId,
      href: `/admin/problems?ref=${referenceId}`,
    });

    // Visitor confirmation email (no sensitive details echoed back)
    await logEmailAttempt({
      to: payload.email,
      subject: "Your Problem Submission Has Been Received",
      referenceId,
      kind: "visitor_confirm",
      text: `Hello,\n\nThank you for sharing your situation. Your submission has been received.\nReference Number: ${referenceId}\nCategory: ${payload.category}\n\nNote: This platform provides general guidance and support and is not an emergency service.\n\nBest regards,\nSimant Shrestha`,
    });

    // Admin alert email (excludes personal problem description for privacy)
    if (process.env.ADMIN_EMAIL) {
      await logEmailAttempt({
        to: process.env.ADMIN_EMAIL,
        subject: `New Problem Submission — ${referenceId}`,
        referenceId,
        kind: "admin_alert",
        text: `A new problem submission has arrived.\n\nReference: ${referenceId}\nCategory: ${payload.category}\nPriority: ${urgentSafetyFlag ? "Urgent Review" : "Normal"}\nReview securely inside /admin/problems.`,
      });
    }

    return NextResponse.json(
      {
        success: true,
        referenceId,
        category: payload.category,
        status: "New",
        urgentSafetyFlag,
        submittedAt: now.toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/problems] POST error:", err);
    return NextResponse.json(
      { error: "Unable to save your submission right now. Please try again." },
      { status: 500 }
    );
  }
}
