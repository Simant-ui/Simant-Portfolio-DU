import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import {
  AnalyticsModel,
  AiUsageModel,
  ContactMessageModel,
  ResumeModel,
  UserModel,
} from "@/models";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      databaseConfigured: false,
      stats: {
        visitors: 0,
        resumesCreated: 0,
        pdfDownloads: 0,
        registeredUsers: 0,
        aiRequests: 0,
        contactInquiries: 0,
      },
      messages: [],
    });
  }

  await connectDB();
  const [
    visitors,
    resumesCreated,
    pdfDownloads,
    registeredUsers,
    aiRequests,
    contactInquiries,
    messages,
  ] = await Promise.all([
    AnalyticsModel.countDocuments({ event: "visit" }),
    ResumeModel.countDocuments({}),
    AnalyticsModel.countDocuments({ event: "pdf_downloaded" }),
    UserModel.countDocuments({}),
    AiUsageModel.countDocuments({}),
    ContactMessageModel.countDocuments({}),
    ContactMessageModel.find({}).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  return NextResponse.json({
    databaseConfigured: true,
    stats: {
      visitors,
      resumesCreated,
      pdfDownloads,
      registeredUsers,
      aiRequests,
      contactInquiries,
    },
    messages: messages.map((m) => ({
      id: String(m._id),
      fullName: m.fullName,
      email: m.email,
      service: m.service,
      subject: m.subject,
      message: m.message,
      status: m.status,
      createdAt: m.createdAt,
    })),
  });
}
