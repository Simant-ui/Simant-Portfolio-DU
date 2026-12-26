import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { AnalyticsModel } from "@/models";

const ALLOWED_EVENTS = new Set([
  "visit",
  "resume_created",
  "pdf_downloaded",
  "cover_letter_created",
]);

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ recorded: false });
    }
    const body = await req.json();
    const event = String(body?.event || "");
    if (!ALLOWED_EVENTS.has(event)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    await connectDB();
    await AnalyticsModel.create({
      event,
      path: typeof body?.path === "string" ? body.path.slice(0, 160) : "/",
    });
    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ recorded: false });
  }
}
