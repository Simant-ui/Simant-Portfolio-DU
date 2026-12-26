import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ResumeModel, AnalyticsModel } from "@/models";

export async function GET() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ resumes: [], databaseConfigured: false });
  }

  await connectDB();
  const docs = await ResumeModel.find({ userId: session.userId })
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json({
    resumes: docs.map((d) => ({
      id: String(d._id),
      documentName: d.documentName,
      documentType: d.documentType,
      data: d.data,
      updatedAt: d.updatedAt,
    })),
    databaseConfigured: true,
  });
}

export async function POST(req: Request) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Changes remain saved locally in your browser." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const documentName = String(body.documentName || "My Resume").slice(0, 120);
    const documentType = String(body.documentType || "professional-resume");
    const data = body.data;
    if (!data || typeof data !== "object") {
      return NextResponse.json({ error: "Invalid resume data." }, { status: 400 });
    }

    await connectDB();
    const doc = await ResumeModel.create({
      userId: session.userId,
      documentName,
      documentType,
      data,
    });

    AnalyticsModel.create({
      event: "resume_created",
      path: "/resume-builder/editor",
    }).catch(() => {});

    return NextResponse.json(
      { id: String(doc._id), documentName: doc.documentName, updatedAt: doc.updatedAt },
      { status: 201 }
    );
  } catch (err) {
    console.error("Save resume error:", err);
    return NextResponse.json({ error: "Could not save resume." }, { status: 500 });
  }
}
