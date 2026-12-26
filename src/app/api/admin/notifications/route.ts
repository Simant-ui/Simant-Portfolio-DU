import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { NotificationModel } from "@/models/crm";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const [items, unreadCount] = await Promise.all([
    NotificationModel.find({}).sort({ createdAt: -1 }).limit(40).lean(),
    NotificationModel.countDocuments({ isRead: false }),
  ]);

  return NextResponse.json({
    unreadCount,
    notifications: items.map((n) => ({ ...n, id: String((n as Record<string, unknown>)._id) })),
  });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  await connectDB();

  if (body.markAll) {
    await NotificationModel.updateMany({ isRead: false }, { $set: { isRead: true } });
    return NextResponse.json({ success: true });
  }

  if (body.id) {
    await NotificationModel.findByIdAndUpdate(body.id, { $set: { isRead: true } });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Notification id required" }, { status: 400 });

  await connectDB();
  await NotificationModel.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
