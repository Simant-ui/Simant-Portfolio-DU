import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { LeadModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { recordAudit } from "@/lib/crm-server";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const docs = await LeadModel.find({}).sort({ updatedAt: -1 }).lean();
  return NextResponse.json({
    leads: docs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
  });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  await connectDB();

  // Duplicate lead prevention for converted submissions
  if (body.relatedReferenceId) {
    const existing = await LeadModel.findOne({ relatedReferenceId: body.relatedReferenceId }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "A lead already exists for this submission.", duplicate: true, lead: existing },
        { status: 409 }
      );
    }
  }

  const leadCode = generateReferenceId("LEAD");
  const doc = await LeadModel.create({
    leadCode,
    contactName: String(body.contactName || "Unnamed Lead"),
    companyName: String(body.companyName || ""),
    email: String(body.email || "unknown@example.com").toLowerCase(),
    phone: String(body.phone || ""),
    whatsapp: String(body.whatsapp || ""),
    leadSource: String(body.leadSource || "Submission"),
    relatedType: String(body.relatedType || ""),
    relatedReferenceId: String(body.relatedReferenceId || ""),
    interestedService: String(body.interestedService || ""),
    businessCategory: String(body.businessCategory || ""),
    title: String(body.title || ""),
    estimatedValue: String(body.estimatedValue || ""),
    priority: body.priority || "Normal",
    stage: body.stage || "New",
    followUpDate: String(body.followUpDate || ""),
  });

  await recordAudit({
    action: "lead_created",
    entityType: "leads",
    entityId: body.relatedReferenceId || leadCode,
    actor: admin.email,
    details: `Lead ${leadCode} created for ${doc.contactName}.`,
  });

  return NextResponse.json({ success: true, lead: doc }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { id, stage, priority, followUpDate, estimatedValue } = body;
  if (!id) return NextResponse.json({ error: "Lead ID is required." }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (stage) update.stage = stage;
  if (priority) update.priority = priority;
  if (followUpDate !== undefined) update.followUpDate = followUpDate;
  if (estimatedValue !== undefined) update.estimatedValue = estimatedValue;

  await connectDB();
  const updated = await LeadModel.findByIdAndUpdate(id, { $set: update }, { new: true });
  if (!updated) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  await recordAudit({
    action: "lead_updated",
    entityType: "leads",
    entityId: updated.leadCode,
    actor: admin.email,
    details: `Lead moved/updated: ${JSON.stringify(update)}`,
  });

  return NextResponse.json({ success: true, lead: updated });
}
