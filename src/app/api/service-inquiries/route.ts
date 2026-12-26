import { NextResponse } from "next/server";
import { serviceInquirySchema } from "@/lib/crm-validation";
import { connectDB } from "@/lib/db";
import { ServiceInquiryModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification, recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`srv:${ip}`, 10, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many service inquiries. Please wait." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = serviceInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service inquiry." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "SRV-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("SRV");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const doc = await ServiceInquiryModel.create({
      ...payload,
      referenceId,
      status: "New",
      priority: "Normal",
      isRead: false,
    });

    await Promise.all([
      recordAdminNotification({
        title: "New Service Inquiry",
        description: `${payload.fullName} requested ${payload.service} — ${payload.projectTitle}`,
        type: "service",
        referenceId,
        href: `/admin/submissions?ref=${referenceId}`,
      }),
      recordAudit({
        action: "submission_created",
        entityType: "serviceInquiries",
        entityId: referenceId,
        actor: payload.email,
        details: `Service inquiry for ${payload.service}.`,
      }),
      logEmailAttempt({
        to: payload.email,
        subject: "Your Submission Has Been Received — Simant Shrestha",
        referenceId,
        kind: "visitor_confirm",
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        referenceId,
        category: payload.service,
        status: "New",
        email: payload.email,
        submittedAt: doc.createdAt || new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Service inquiry POST error:", err);
    return NextResponse.json({ error: "Could not save service inquiry." }, { status: 500 });
  }
}
