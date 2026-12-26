import nodemailer from "nodemailer";
import {
  AuditLogModel,
  BusinessIdeaModel,
  ContactInquiryModel,
  EmailLogModel,
  MeetingRequestModel,
  NotificationModel,
  PartnershipRequestModel,
  ServiceInquiryModel,
} from "@/models/crm";
import { SettingModel } from "@/models";
import { decryptSecret } from "@/lib/crypto";

export type SubmissionTypeKey = "idea" | "contact" | "service" | "partnership" | "meeting";

export function modelForSubmissionType(type: SubmissionTypeKey) {
  switch (type) {
    case "idea":
      return BusinessIdeaModel;
    case "contact":
      return ContactInquiryModel;
    case "service":
      return ServiceInquiryModel;
    case "partnership":
      return PartnershipRequestModel;
    case "meeting":
      return MeetingRequestModel;
  }
}

export async function recordAdminNotification(params: {
  title: string;
  description: string;
  type: SubmissionTypeKey | "followup" | "system";
  referenceId: string;
  href: string;
}) {
  try {
    await NotificationModel.create({
      title: params.title,
      description: params.description.slice(0, 240),
      type: params.type,
      referenceId: params.referenceId,
      href: params.href,
      isRead: false,
    });
  } catch (err) {
    console.error("Notification log failed:", err);
  }
}

export async function recordAudit(params: {
  action: string;
  entityType: string;
  entityId?: string;
  actor?: string;
  details?: string;
}) {
  try {
    await AuditLogModel.create({
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId || "",
      actor: params.actor || "System",
      details: params.details || "",
    });
  } catch {
    // non-fatal
  }
}

export async function logEmailAttempt(params: {
  to: string;
  subject: string;
  referenceId: string;
  kind: "admin_alert" | "visitor_confirm" | "manual";
  text?: string;
}) {
  try {
    const doc = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
      | { value?: { gmailEmail: string; encryptedPassword: string; fromName?: string; enabled?: boolean } }
      | null;

    if (!doc?.value?.gmailEmail || !doc?.value?.encryptedPassword || doc.value.enabled === false) {
      await EmailLogModel.create({
        to: params.to,
        subject: params.subject,
        referenceId: params.referenceId,
        kind: params.kind,
        status: "skipped_unconfigured",
        error: "SMTP not configured or disabled in Admin Panel.",
      });
      return;
    }

    const appPassword = decryptSecret(doc.value.encryptedPassword);
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: doc.value.gmailEmail,
        pass: appPassword,
      },
    });

    const bodyText =
      params.text ||
      (params.kind === "visitor_confirm"
        ? `Hello,\n\nThank you for reaching out. Your submission has been received.\nReference Number: ${params.referenceId}\n\nBest regards,\nSimant Shrestha`
        : `New submission received.\nReference Number: ${params.referenceId}\nSubject: ${params.subject}`);

    await transporter.sendMail({
      from: `"${doc.value.fromName || "Simant Shrestha"}" <${doc.value.gmailEmail}>`,
      to: params.to,
      subject: params.subject,
      text: bodyText,
    });

    await EmailLogModel.create({
      to: params.to,
      subject: params.subject,
      referenceId: params.referenceId,
      kind: params.kind,
      status: "sent",
    });
  } catch (err) {
    await EmailLogModel.create({
      to: params.to,
      subject: params.subject,
      referenceId: params.referenceId,
      kind: params.kind,
      status: "failed",
      error: err instanceof Error ? err.message : "Email send failed",
    }).catch(() => {});
  }
}
