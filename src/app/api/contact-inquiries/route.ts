import { NextResponse } from "next/server";
import { contactInquirySchema } from "@/lib/crm-validation";
import { connectDB } from "@/lib/db";
import { ContactInquiryModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification, recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`inq:${ip}`, 10, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests. Please try later." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact inquiry." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "INQ-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("INQ");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const doc = await ContactInquiryModel.create({
      ...payload,
      referenceId,
      status: "New",
      priority: "Normal",
      isRead: false,
    });

    await Promise.all([
      recordAdminNotification({
        title: "New Contact Inquiry",
        description: `${payload.fullName}: ${payload.subject}`,
        type: "contact",
        referenceId,
        href: `/admin/submissions?ref=${referenceId}`,
      }),
      recordAudit({
        action: "submission_created",
        entityType: "contactInquiries",
        entityId: referenceId,
        actor: payload.email,
        details: `Contact inquiry "${payload.subject}".`,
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
        category: payload.category,
        status: "New",
        email: payload.email,
        submittedAt: doc.createdAt || new Date().toISOString(),
        message: `Your inquiry has been received. Reference: ${referenceId}`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact inquiry POST error:", err);
    return NextResponse.json({ error: "Could not save inquiry right now." }, { status: 500 });
  }
}
