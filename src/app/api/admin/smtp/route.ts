import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { SettingModel } from "@/models";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { EmailLogModel } from "@/models/crm";

export interface StoredSmtpConfig {
  gmailEmail: string;
  encryptedPassword: string;
  fromName: string;
  enabled: boolean;
  updatedAt?: string;
}

export async function getActiveSmtpConfig(): Promise<{
  gmailEmail: string;
  appPassword: string;
  fromName: string;
  enabled: boolean;
} | null> {
  await connectDB();
  const doc = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
    | { value?: StoredSmtpConfig }
    | null;
  if (!doc?.value?.gmailEmail || !doc?.value?.encryptedPassword) {
    return null;
  }
  try {
    const appPassword = decryptSecret(doc.value.encryptedPassword);
    return {
      gmailEmail: doc.value.gmailEmail,
      appPassword,
      fromName: doc.value.fromName || "Simant Shrestha",
      enabled: doc.value.enabled !== false,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const doc = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
    | { value?: StoredSmtpConfig }
    | null;

  const val = doc?.value;
  return NextResponse.json({
    configured: Boolean(val?.gmailEmail && val?.encryptedPassword),
    gmailEmail: val?.gmailEmail || "",
    fromName: val?.fromName || "Simant Shrestha",
    enabled: val?.enabled !== false,
    hasPassword: Boolean(val?.encryptedPassword),
    updatedAt: val?.updatedAt || null,
  });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const gmailEmail = String(body.gmailEmail || "").trim().toLowerCase();
  const appPassword = String(body.appPassword || "").replace(/\s+/g, "");
  const fromName = String(body.fromName || "Simant Shrestha").trim().slice(0, 80);
  const enabled = body.enabled !== false;

  if (!gmailEmail || !gmailEmail.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid Gmail address." }, { status: 400 });
  }

  await connectDB();
  const existing = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
    | { value?: StoredSmtpConfig }
    | null;

  let encryptedPassword = existing?.value?.encryptedPassword || "";
  if (appPassword) {
    encryptedPassword = encryptSecret(appPassword);
  }

  if (!encryptedPassword) {
    return NextResponse.json(
      { error: "Please enter your 16-character Google App Password." },
      { status: 400 }
    );
  }

  await SettingModel.findOneAndUpdate(
    { key: "smtpConfig" },
    {
      $set: {
        key: "smtpConfig",
        value: {
          gmailEmail,
          encryptedPassword,
          fromName,
          enabled,
          updatedAt: new Date().toISOString(),
        },
      },
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({ success: true, message: "SMTP settings saved securely (encrypted in MongoDB)." });
}

export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const config = await getActiveSmtpConfig();
  if (!config) {
    return NextResponse.json(
      { error: "SMTP is not saved yet. Save your Gmail and App Password first." },
      { status: 400 }
    );
  }

  const testTo = String(body.testTo || config.gmailEmail).trim();
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: config.gmailEmail,
      pass: config.appPassword,
    },
  });

  try {
    await transporter.sendMail({
      from: `"${config.fromName}" <${config.gmailEmail}>`,
      to: testTo,
      subject: "SMTP Test Email — Simant Admin Studio",
      text: "Your Gmail SMTP configuration in Simant Admin Studio is working correctly.",
    });

    await EmailLogModel.create({
      to: testTo,
      subject: "SMTP Test Email — Simant Admin Studio",
      referenceId: "SMTP-TEST",
      kind: "manual",
      status: "sent",
    });

    return NextResponse.json({ success: true, message: `Test email sent successfully to ${testTo}!` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to send test email.";
    await EmailLogModel.create({
      to: testTo,
      subject: "SMTP Test Email — Simant Admin Studio",
      referenceId: "SMTP-TEST",
      kind: "manual",
      status: "failed",
      error: msg,
    }).catch(() => {});
    return NextResponse.json({ error: `SMTP failed: ${msg}` }, { status: 500 });
  }
}

export async function DELETE() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  await SettingModel.findOneAndDelete({ key: "smtpConfig" });
  return NextResponse.json({ success: true, message: "SMTP configuration cleared." });
}
