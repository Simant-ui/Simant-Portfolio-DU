import { NextResponse } from "next/server";
import { meetingRequestSchema } from "@/lib/crm-validation";
import { connectDB } from "@/lib/db";
import { MeetingRequestModel } from "@/models/crm";
import { generateReferenceId } from "@/lib/reference";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logEmailAttempt, recordAdminNotification, recordAudit } from "@/lib/crm-server";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`mtg:${ip}`, 8, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many meeting requests." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = meetingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid meeting request." },
        { status: 400 }
      );
    }

    if (parsed.data.honeypot) {
      return NextResponse.json({ success: true, referenceId: "MTG-IGNORED" });
    }

    await connectDB();
    const referenceId = generateReferenceId("MTG");
    const { honeypot: _h, ...payload } = parsed.data;
    void _h;

    const doc = await MeetingRequestModel.create({
      ...payload,
      referenceId,
      status: "New",
      priority: "Normal",
      isRead: false,
    });

    await Promise.all([
      recordAdminNotification({
        title: "New Meeting Request (Pending Approval)",
        description: `${payload.fullName} requested ${payload.meetingType} on ${payload.preferredDate} at ${payload.preferredTime}`,
        type: "meeting",
        referenceId,
        href: `/admin/submissions?ref=${referenceId}`,
      }),
      recordAudit({
        action: "submission_created",
        entityType: "meetingRequests",
        entityId: referenceId,
        actor: payload.email,
        details: `Meeting requested for ${payload.preferredDate} ${payload.preferredTime} (${payload.timeZone}).`,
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
        category: payload.meetingType,
        status: "New",
        email: payload.email,
        submittedAt: doc.createdAt || new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Meeting request POST error:", err);
    return NextResponse.json({ error: "Could not save meeting request." }, { status: 500 });
  }
}
