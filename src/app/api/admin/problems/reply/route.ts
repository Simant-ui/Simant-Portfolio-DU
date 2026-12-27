import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getActiveSmtpConfig } from "@/lib/smtp-config";
import { getOpenAIClient, getAIModel, isAIConfigured } from "@/lib/openai";
import {
  EmailOutboxModel,
  ProblemActivityLogModel,
  ProblemResponseModel,
  ProblemSubmissionModel,
} from "@/models/problems";
import { EmailLogModel } from "@/models/crm";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { kind, referenceId, subject, content, to, aiAction } = body;

  if (!referenceId) {
    return NextResponse.json({ error: "referenceId is required." }, { status: 400 });
  }

  await connectDB();
  const problem = (await ProblemSubmissionModel.findOne({ referenceId }).lean()) as
    | { title?: string; description?: string; category?: string; email?: string }
    | null;
  if (!problem) return NextResponse.json({ error: "Problem not found." }, { status: 404 });

  // 1. Private internal note
  if (kind === "note") {
    if (!content?.trim()) {
      return NextResponse.json({ error: "Note content is required." }, { status: 400 });
    }
    const doc = await ProblemResponseModel.create({
      referenceId,
      channel: "Note",
      content: String(content).trim(),
      isPrivateNote: true,
      sentStatus: "saved",
      adminName: admin.name || "Simant Shrestha",
    });
    await ProblemActivityLogModel.create({
      referenceId,
      action: "note_added",
      actor: admin.email,
      details: "Private admin note added.",
    });
    return NextResponse.json({ success: true, item: doc });
  }

  // 2. AI Suggested Response Draft
  if (kind === "ai") {
    if (!isAIConfigured()) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured. Write a reply manually below." },
        { status: 503 }
      );
    }
    const client = getOpenAIClient();
    if (!client) return NextResponse.json({ error: "AI unavailable." }, { status: 503 });

    const completion = await client.chat.completions.create({
      model: getAIModel(),
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You are a supportive, practical assistant helping an administrator draft a thoughtful human reply to a visitor's life/career/business problem. Never give medical diagnoses, legal guarantees, or financial promises. Keep the tone empathetic, clear, and actionable. Mark clearly that this is general guidance.",
        },
        {
          role: "user",
          content: `Action: ${aiAction || "draft-reply"}\nCategory: ${problem.category}\nTitle: ${problem.title}\nDescription: ${problem.description}`,
        },
      ],
    });
    const draft = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ success: true, draft });
  }

  // 3. Real SMTP Email Reply
  if (kind === "email") {
    const recipient = String(to || problem.email || "").trim();
    const mailSubject = String(subject || `Re: ${referenceId} — ${problem.title}`).trim();
    const mailBody = String(content || "").trim();
    if (!recipient || !mailBody) {
      return NextResponse.json({ error: "Recipient email and message are required." }, { status: 400 });
    }

    const smtp = await getActiveSmtpConfig();
    if (!smtp || !smtp.enabled) {
      await EmailOutboxModel.create({
        to: recipient,
        subject: mailSubject,
        text: mailBody,
        referenceId,
        status: "failed",
        error: "SMTP not configured in /admin/smtp.",
      });
      return NextResponse.json(
        { error: "SMTP is not configured yet. Set up Gmail SMTP in /admin/smtp first." },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: smtp.gmailEmail, pass: smtp.appPassword },
    });

    try {
      await transporter.sendMail({
        from: `"${smtp.fromName}" <${smtp.gmailEmail}>`,
        to: recipient,
        subject: mailSubject,
        text: mailBody,
      });

      await ProblemResponseModel.create({
        referenceId,
        channel: "Email",
        subject: mailSubject,
        content: mailBody,
        isPrivateNote: false,
        sentStatus: "sent",
        adminName: admin.name || "Simant Shrestha",
      });
      await EmailLogModel.create({
        to: recipient,
        subject: mailSubject,
        referenceId,
        kind: "manual",
        status: "sent",
      });
      await ProblemSubmissionModel.updateOne(
        { referenceId },
        { $set: { status: "Replied" } }
      );
      await ProblemActivityLogModel.create({
        referenceId,
        action: "email_replied",
        actor: admin.email,
        details: `Email accepted by SMTP for ${recipient}.`,
      });

      return NextResponse.json({
        success: true,
        message: `Reply accepted by SMTP for ${recipient}.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP error";
      await EmailLogModel.create({
        to: recipient,
        subject: mailSubject,
        referenceId,
        kind: "manual",
        status: "failed",
        error: msg,
      }).catch(() => {});
      return NextResponse.json({ error: `Failed to send email: ${msg}` }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "Invalid action kind." }, { status: 400 });
}
