import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { AdminNoteModel, CommunicationLogModel } from "@/models/crm";
import { recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { kind, referenceId, submissionType, content, channel, outcome } = body;

  if (!referenceId || !submissionType) {
    return NextResponse.json({ error: "referenceId and submissionType are required." }, { status: 400 });
  }

  await connectDB();

  if (kind === "communication") {
    const doc = await CommunicationLogModel.create({
      referenceId,
      submissionType,
      channel: channel || "Other",
      outcome: outcome || "",
      adminName: admin.name || "Simant Shrestha",
    });
    await recordAudit({
      action: "communication_logged",
      entityType: submissionType,
      entityId: referenceId,
      actor: admin.email,
      details: `${channel}: ${outcome || "Attempt recorded"}`,
    });
    return NextResponse.json({ success: true, item: doc }, { status: 201 });
  }

  if (!content || !String(content).trim()) {
    return NextResponse.json({ error: "Note content is required." }, { status: 400 });
  }

  const doc = await AdminNoteModel.create({
    referenceId,
    submissionType,
    content: String(content).trim().slice(0, 4000),
    adminName: admin.name || "Simant Shrestha",
  });
  await recordAudit({
    action: "note_added",
    entityType: submissionType,
    entityId: referenceId,
    actor: admin.email,
    details: "Added a private admin note.",
  });

  return NextResponse.json({ success: true, item: doc }, { status: 201 });
}
