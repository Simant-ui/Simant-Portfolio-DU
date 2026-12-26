import { NextResponse } from "next/server";
import { partnershipRequestSchema } from "@/lib/crm-validation";
import { connectDB } from "@/lib/db";
import { PartnershipRequestModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification, recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`ptr:${ip}`, 8, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many partnership requests." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = partnershipRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid partnership request." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "PTR-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("PTR");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const doc = await PartnershipRequestModel.create({
      ...payload,
      referenceId,
      status: "New",
      priority: "Normal",
      isRead: false,
    });

    await Promise.all([
      recordAdminNotification({
        title: "New Partnership Request",
        description: `${payload.companyName} (${payload.partnershipType}) — ${payload.fullName}`,
        type: "partnership",
        referenceId,
        href: `/admin/submissions?ref=${referenceId}`,
      }),
      recordAudit({
        action: "submission_created",
        entityType: "partnershipRequests",
        entityId: referenceId,
        actor: payload.email,
        details: `Partnership request from ${payload.companyName}.`,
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
        category: payload.partnershipType,
        status: "New",
        email: payload.email,
        submittedAt: doc.createdAt || new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Partnership request POST error:", err);
    return NextResponse.json({ error: "Could not save partnership request." }, { status: 500 });
  }
}
