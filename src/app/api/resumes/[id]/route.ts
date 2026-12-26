import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ResumeModel } from "@/models";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  await connectDB();
  const doc = (await ResumeModel.findOne({ _id: id, userId: session.userId }).lean()) as
    | { _id: unknown; documentName: string; documentType: string; data: unknown; updatedAt: unknown }
    | null;
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  return NextResponse.json({
    id: String(doc._id),
    documentName: doc.documentName,
    documentType: doc.documentType,
    data: doc.data,
    updatedAt: doc.updatedAt,
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const body = await req.json();
  await connectDB();

  const update: Record<string, unknown> = {};
  if (typeof body.documentName === "string") update.documentName = body.documentName.slice(0, 120);
  if (typeof body.documentType === "string") update.documentType = body.documentType;
  if (body.data && typeof body.data === "object") update.data = body.data;

  const doc = await ResumeModel.findOneAndUpdate(
    { _id: id, userId: session.userId },
    { $set: update },
    { new: true }
  );
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  return NextResponse.json({
    id: String(doc._id),
    documentName: doc.documentName,
    updatedAt: doc.updatedAt,
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  await connectDB();
  const doc = await ResumeModel.findOneAndDelete({ _id: id, userId: session.userId });
  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
