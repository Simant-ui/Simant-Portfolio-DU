import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ContactMessageModel } from "@/models";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`contact:${ip}`, 8, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many inquiries sent. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data." },
        { status: 400 }
      );
    }

    // Honeypot check
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ success: true, message: "Inquiry received." });
    }

    const { website: _ignore, ...payload } = parsed.data;
    void _ignore;

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          persisted: false,
          message:
            "Your inquiry was validated successfully. Configure MONGODB_URI in your environment to store inquiries in the database.",
        },
        { status: 200 }
      );
    }

    await connectDB();
    const doc = await ContactMessageModel.create(payload);

    return NextResponse.json(
      {
        success: true,
        persisted: true,
        id: String(doc._id),
        message: "Thank you for reaching out. Your inquiry has been saved.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json(
      { error: "Unable to process your inquiry right now. Please try again later." },
      { status: 500 }
    );
  }
}
