import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ProblemFollowUpModel, ProblemSubmissionModel } from "@/models/problems";
import { csvSafeCell } from "@/lib/crm-constants";
import { formatNepalDate, formatNepalTime } from "@/lib/nepal-time";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";
  const category = searchParams.get("category") || "all";
  const priority = searchParams.get("priority") || "all";
  const search = (searchParams.get("search") || "").trim();
  const format = searchParams.get("format") || "json";

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (status !== "all") filter.status = status;
  if (category !== "all") filter.category = category;
  if (priority !== "all") filter.priority = priority;
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { referenceId: { $regex: safe, $options: "i" } },
      { fullName: { $regex: safe, $options: "i" } },
      { email: { $regex: safe, $options: "i" } },
      { title: { $regex: safe, $options: "i" } },
    ];
  }

  const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));

  const [
    items,
    total,
    today,
    newCount,
    underReview,
    replied,
    inProgress,
    resolved,
    closed,
    pendingFollowUps,
    byCategory,
    byStatus,
  ] = await Promise.all([
    ProblemSubmissionModel.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
    ProblemSubmissionModel.countDocuments({}),
    ProblemSubmissionModel.countDocuments({ createdAt: { $gte: startOfToday } }),
    ProblemSubmissionModel.countDocuments({ status: "New" }),
    ProblemSubmissionModel.countDocuments({ status: "Under Review" }),
    ProblemSubmissionModel.countDocuments({ status: "Replied" }),
    ProblemSubmissionModel.countDocuments({ status: "Support in Progress" }),
    ProblemSubmissionModel.countDocuments({ status: "Resolved" }),
    ProblemSubmissionModel.countDocuments({ status: "Closed" }),
    ProblemFollowUpModel.countDocuments({ completed: false }),
    ProblemSubmissionModel.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ProblemSubmissionModel.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const rows = (items as Record<string, unknown>[]).map((d) => ({
    ...d,
    id: String(d._id),
  }));

  if (format === "csv") {
    const header = [
      "Reference ID",
      "Name",
      "Email",
      "Phone",
      "Category",
      "Title",
      "Priority",
      "Status",
      "Date (NPT)",
      "Time (NPT)",
    ];
    const lines = [
      header.map(csvSafeCell).join(","),
      ...rows.map((r: Record<string, unknown>) =>
        [
          r.referenceId,
          r.fullName,
          r.email,
          r.phone,
          r.category,
          r.title,
          r.priority,
          r.status,
          formatNepalDate(String(r.createdAt || "")),
          formatNepalTime(String(r.createdAt || "")),
        ]
          .map(csvSafeCell)
          .join(",")
      ),
    ];
    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="problem_submissions.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      stats: {
        total,
        today,
        newCount,
        underReview,
        replied,
        inProgress,
        resolved,
        closed,
        pendingFollowUps,
      },
      charts: {
        byCategory: byCategory.map((c: { _id?: string; count: number }) => ({
          label: c._id || "Other",
          count: c.count,
        })),
        byStatus: byStatus.map((s: { _id?: string; count: number }) => ({
          label: s._id || "New",
          count: s.count,
        })),
      },
      problems: rows,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
