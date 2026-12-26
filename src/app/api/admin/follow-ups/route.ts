import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { FollowUpModel } from "@/models/crm";
import { recordAudit } from "@/lib/crm-server";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const docs = await FollowUpModel.find({}).sort({ followUpDate: 1 }).lean();
  return NextResponse.json({
    followUps: docs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
  });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  if (!body.contactName || !body.followUpDate) {
    return NextResponse.json({ error: "Contact name and date are required." }, { status: 400 });
  }

  await connectDB();
  const doc = await FollowUpModel.create({
    relatedType: body.relatedType || "general",
    relatedId: body.relatedId || "",
    referenceId: body.referenceId || "",
    contactName: body.contactName,
    followUpDate: body.followUpDate,
    followUpTime: body.followUpTime || "10:00",
    contactMethod: body.contactMethod || "Email",
    reminder: body.reminder !== false,
    notes: body.notes || "",
    completed: false,
  });

  await recordAudit({
    action: "followup_scheduled",
    entityType: body.relatedType || "followUps",
    entityId: body.referenceId || String(doc._id),
    actor: admin.email,
    details: `Follow-up scheduled for ${body.followUpDate} ${body.followUpTime || ""}`,
  });

  return NextResponse.json({ success: true, followUp: doc }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  await connectDB();
  const doc = await FollowUpModel.findByIdAndUpdate(
    body.id,
    { $set: { completed: Boolean(body.completed) } },
    { new: true }
  );
  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, followUp: doc });
}
