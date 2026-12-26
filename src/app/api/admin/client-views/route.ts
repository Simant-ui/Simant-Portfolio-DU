import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  PageViewModel,
  VisitorEventModel,
  VisitorModel,
  VisitorSessionModel,
} from "@/models/analytics";
import { csvSafeCell } from "@/lib/crm-constants";
import { formatNepalDate, formatNepalTime } from "@/lib/nepal-time";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format") || "json";

  await connectDB();

  const now = Date.now();
  const activeCutoff = new Date(now - 2 * 60 * 1000); // Online if active within 2 min
  const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [
    totalVisitors,
    todayVisitors,
    yesterdayVisitors,
    activeVisitors,
    weeklyVisitors,
    monthlyVisitors,
    returningVisitors,
    totalPageViews,
    mobileVisitors,
    desktopVisitors,
    avgDurationAgg,
    sessions,
    topPages,
    deviceBreakdown,
    browserBreakdown,
    countryBreakdown,
    regionBreakdown,
    cityBreakdown,
    sourceBreakdown,
    recentEvents,
  ] = await Promise.all([
    VisitorModel.countDocuments({}),
    VisitorSessionModel.countDocuments({ startedAt: { $gte: startOfToday } }),
    VisitorSessionModel.countDocuments({
      startedAt: { $gte: startOfYesterday, $lt: startOfToday },
    }),
    VisitorSessionModel.countDocuments({ lastActiveAt: { $gte: activeCutoff } }),
    VisitorSessionModel.countDocuments({ startedAt: { $gte: weekAgo } }),
    VisitorSessionModel.countDocuments({ startedAt: { $gte: monthAgo } }),
    VisitorModel.countDocuments({ totalVisits: { $gt: 1 } }),
    PageViewModel.countDocuments({}),
    VisitorSessionModel.countDocuments({ deviceType: "Mobile" }),
    VisitorSessionModel.countDocuments({ deviceType: "Desktop" }),
    VisitorSessionModel.aggregate([
      { $group: { _id: null, avg: { $avg: "$durationSeconds" } } },
    ]),
    VisitorSessionModel.find({}).sort({ lastActiveAt: -1 }).limit(100).lean(),
    PageViewModel.aggregate([
      { $group: { _id: "$path", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$deviceType", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$browser", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$country", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$region", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$city", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    VisitorSessionModel.aggregate([
      { $group: { _id: "$trafficSource", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    VisitorEventModel.find({}).sort({ occurredAt: -1 }).limit(20).lean(),
  ]);

  const visitorIds = Array.from(
    new Set((sessions as Record<string, unknown>[]).map((s) => String(s.visitorId)))
  );
  const visitors = (await VisitorModel.find({
    visitorId: { $in: visitorIds },
  }).lean()) as Record<string, unknown>[];
  const visitorMap = new Map(visitors.map((v) => [String(v.visitorId), v]));

  const rows = (sessions as Record<string, unknown>[]).map((s) => {
    const v = visitorMap.get(String(s.visitorId));
    const lastActive = new Date(String(s.lastActiveAt || s.startedAt));
    return {
      sessionId: String(s.sessionId),
      visitorId: String(s.visitorId),
      name: String(v?.name || ""),
      email: String(v?.email || ""),
      country: String(s.country || "Unknown"),
      region: String(s.region || "Unknown"),
      city: String(s.city || "Unknown"),
      lat: typeof s.lat === "number" ? s.lat : null,
      lon: typeof s.lon === "number" ? s.lon : null,
      isp: String(s.isp || "Unknown"),
      maskedIp: String(s.maskedIp || ""),
      deviceType: String(s.deviceType || "Desktop"),
      browser: String(s.browser || "Unknown"),
      os: String(s.os || "Unknown"),
      currentPage: String(s.currentPage || "/"),
      visitedPages: Array.isArray(s.visitedPages) ? (s.visitedPages as string[]) : [],
      trafficSource: String(s.trafficSource || "Direct"),
      durationSeconds: Number(s.durationSeconds || 0),
      totalVisits: Number(v?.totalVisits || 1),
      firstVisit: String(v?.firstVisit || s.startedAt || ""),
      startedAt: String(s.startedAt || ""),
      lastActiveAt: lastActive.toISOString(),
      online: lastActive.getTime() >= activeCutoff.getTime(),
    };
  });

  if (format === "csv") {
    const header = [
      "Visitor ID",
      "Name",
      "Email",
      "Country",
      "City",
      "Device",
      "Browser",
      "Current Page",
      "Visit Date (NPT)",
      "Visit Time (NPT)",
      "Duration (s)",
      "Total Visits",
      "Status",
      "Source",
    ];
    const csvLines = [
      header.map(csvSafeCell).join(","),
      ...rows.map((r) =>
        [
          r.visitorId,
          r.name || "Guest Visitor",
          r.email || "Not Available",
          r.country,
          r.city,
          r.deviceType,
          r.browser,
          r.currentPage,
          formatNepalDate(r.startedAt),
          formatNepalTime(r.startedAt),
          r.durationSeconds,
          r.totalVisits,
          r.online ? "Online" : "Offline",
          r.trafficSource,
        ]
          .map(csvSafeCell)
          .join(",")
      ),
    ];
    return new NextResponse(csvLines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="client_views_export.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    {
      kpis: {
        totalVisitors,
        todayVisitors,
        yesterdayVisitors,
        activeVisitors,
        weeklyVisitors,
        monthlyVisitors,
        uniqueVisitors: totalVisitors,
        returningVisitors,
        totalPageViews,
        avgDurationSeconds: Math.round(avgDurationAgg?.[0]?.avg || 0),
        mobileVisitors,
        desktopVisitors,
      },
      charts: {
        topPages: topPages.map((x: { _id?: string; count: number }) => ({ label: x._id || "/", count: x.count })),
        devices: deviceBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Unknown", count: x.count })),
        browsers: browserBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Unknown", count: x.count })),
        countries: countryBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Unknown", count: x.count })),
        regions: regionBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Unknown", count: x.count })),
        cities: cityBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Unknown", count: x.count })),
        sources: sourceBreakdown.map((x: { _id?: string; count: number }) => ({ label: x._id || "Direct", count: x.count })),
      },
      sessions: rows,
      events: recentEvents.map((e) => ({ ...e, id: String((e as Record<string, unknown>)._id) })),
      updatedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
