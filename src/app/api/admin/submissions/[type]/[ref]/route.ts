import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { modelForSubmissionType, recordAudit, SubmissionTypeKey } from "@/lib/crm-server";
import { AdminNoteModel, AuditLogModel, CommunicationLogModel } from "@/models/crm";

const VALID_TYPES = new Set(["idea", "contact", "service", "partnership", "meeting"]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string; ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, ref } = await context.params;
  if (!VALID_TYPES.has(type)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  await connectDB();
  const Model = modelForSubmissionType(type as SubmissionTypeKey);
  const doc = (await Model.findOneAndUpdate(
    { referenceId: ref },
    { $set: { isRead: true } },
    { new: true }
  ).lean()) as Record<string, unknown> | null;

  if (!doc) return NextResponse.json({ error: "Submission not found" }, { status: 404 });

  const [notes, communications, timeline] = await Promise.all([
    AdminNoteModel.find({ referenceId: ref }).sort({ createdAt: -1 }).lean(),
    CommunicationLogModel.find({ referenceId: ref }).sort({ createdAt: -1 }).lean(),
    AuditLogModel.find({ entityId: ref }).sort({ createdAt: -1 }).lean(),
  ]);

  return NextResponse.json({
    submission: { ...doc, id: String(doc._id), submissionType: type },
    notes: notes.map((n) => ({ ...n, id: String((n as Record<string, unknown>)._id) })),
    communications: communications.map((c) => ({ ...c, id: String((c as Record<string, unknown>)._id) })),
    timeline: timeline.map((t) => ({ ...t, id: String((t as Record<string, unknown>)._id) })),
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ type: string; ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, ref } = await context.params;
  if (!VALID_TYPES.has(type)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  const body = await req.json();
  const update: Record<string, unknown> = {};
  const allowed = ["status", "priority", "assignedTo", "aiAnalysis", "proposedAlternative", "isRead"];
  for (const k of allowed) {
    if (body[k] !== undefined) update[k] = body[k];
  }

  await connectDB();
  const Model = modelForSubmissionType(type as SubmissionTypeKey);
  const updated = await Model.findOneAndUpdate({ referenceId: ref }, { $set: update }, { new: true });
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await recordAudit({
    action: "submission_updated",
    entityType: type,
    entityId: ref,
    actor: admin.email,
    details: `Updated fields: ${Object.keys(update).join(", ")}`,
  });

  return NextResponse.json({ success: true, submission: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ type: string; ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, ref } = await context.params;
  if (!VALID_TYPES.has(type)) return NextResponse.json({ error: "Invalid type" }, { status: 400 });

  await connectDB();
  const Model = modelForSubmissionType(type as SubmissionTypeKey);
  const deleted = await Model.findOneAndDelete({ referenceId: ref });
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await recordAudit({
    action: "submission_deleted",
    entityType: type,
    entityId: ref,
    actor: admin.email,
    details: `Deleted submission ${ref}.`,
  });

  return NextResponse.json({ success: true });
}
