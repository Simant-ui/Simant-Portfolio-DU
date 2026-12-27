import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  ProblemActivityLogModel,
  ProblemFollowUpModel,
  ProblemResponseModel,
  ProblemSubmissionModel,
} from "@/models/problems";

export async function GET(
  _req: Request,
  context: { params: Promise<{ ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { ref } = await context.params;
  await connectDB();

  const problem = (await ProblemSubmissionModel.findOneAndUpdate(
    { referenceId: ref },
    { $set: { isRead: true } },
    { new: true }
  ).lean()) as Record<string, unknown> | null;

  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });

  const [responses, activity, followUps] = await Promise.all([
    ProblemResponseModel.find({ referenceId: ref }).sort({ createdAt: -1 }).lean(),
    ProblemActivityLogModel.find({ referenceId: ref }).sort({ createdAt: -1 }).lean(),
    ProblemFollowUpModel.find({ referenceId: ref }).sort({ followUpDate: 1 }).lean(),
  ]);

  return NextResponse.json({
    problem: { ...problem, id: String(problem._id) },
    responses: responses.map((r) => ({ ...r, id: String((r as Record<string, unknown>)._id) })),
    activity: activity.map((a) => ({ ...a, id: String((a as Record<string, unknown>)._id) })),
    followUps: followUps.map((f) => ({ ...f, id: String((f as Record<string, unknown>)._id) })),
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { ref } = await context.params;
  const body = await req.json();
  const update: Record<string, unknown> = {};

  if (body.status) {
    update.status = body.status;
    if (body.status === "Resolved") update.resolvedAt = new Date();
  }
  if (body.priority) update.priority = body.priority;
  if (body.assignedTo) update.assignedTo = body.assignedTo;
  if (body.resolvedConfirmedByUser !== undefined) {
    update.resolvedConfirmedByUser = Boolean(body.resolvedConfirmedByUser);
  }

  await connectDB();
  const updated = await ProblemSubmissionModel.findOneAndUpdate(
    { referenceId: ref },
    { $set: update },
    { new: true }
  );
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await ProblemActivityLogModel.create({
    referenceId: ref,
    action: "status_updated",
    actor: admin.email,
    details: `Updated: ${Object.keys(update).join(", ")}`,
  });

  return NextResponse.json({ success: true, problem: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ ref: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { ref } = await context.params;
  await connectDB();
  await ProblemSubmissionModel.findOneAndDelete({ referenceId: ref });
  await ProblemActivityLogModel.create({
    referenceId: ref,
    action: "deleted",
    actor: admin.email,
    details: "Problem submission permanently deleted by admin.",
  });

  return NextResponse.json({ success: true });
}
