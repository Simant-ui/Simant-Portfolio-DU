import { NextResponse } from "next/server";
import { getSession, clearSessionCookie } from "@/lib/auth";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { UserModel, ResumeModel, CoverLetterModel } from "@/models";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      id: session.userId,
      name: session.name,
      email: session.email,
      role: session.role,
    },
  });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  await connectDB();
  await Promise.all([
    ResumeModel.deleteMany({ userId: session.userId }),
    CoverLetterModel.deleteMany({ userId: session.userId }),
    UserModel.findByIdAndDelete(session.userId),
  ]);
  await clearSessionCookie();
  return NextResponse.json({ success: true, message: "Account and personal data deleted." });
}
