import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  BusinessIdeaModel,
  ContactInquiryModel,
  FollowUpModel,
  LeadModel,
  MeetingRequestModel,
  NotificationModel,
  PartnershipRequestModel,
  ServiceInquiryModel,
} from "@/models/crm";
import {
  AiUsageModel,
  AnalyticsModel,
  CoverLetterModel,
  ResumeModel,
  SettingModel,
  UserModel,
} from "@/models";

export async function GET(req: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: "Administrator access required. Please sign in as admin." },
        { status: 403 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const daysParam = Number(searchParams.get("days") || "7");
    const days = Number.isFinite(daysParam) && daysParam > 0 && daysParam <= 90 ? daysParam : 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const warnings: string[] = [];
    async function safeCount(label: string, fn: () => Promise<number>): Promise<number | null> {
      try {
        return await fn();
      } catch (err) {
        console.error(`[crm-overview] Failed counting ${label}:`, err);
        warnings.push(label);
        return null;
      }
    }

    const [
      totalIdeas,
      newIdeas,
      totalContacts,
      totalServices,
      totalPartnerships,
      totalMeetings,
      pendingMeetings,
      totalLeads,
      activeLeads,
      pendingFollowUps,
      completedCollaborations,
      activeCollaborations,
      registeredUsers,
      totalResumes,
      totalCoverLetters,
      pdfDownloads,
      aiRequests,
      aiErrors,
      unreadNotifications,
    ] = await Promise.all([
      safeCount("Business Ideas", () => BusinessIdeaModel.countDocuments({})),
      safeCount("New Business Ideas", () => BusinessIdeaModel.countDocuments({ status: "New" })),
      safeCount("Contact Inquiries", () => ContactInquiryModel.countDocuments({})),
      safeCount("Service Inquiries", () => ServiceInquiryModel.countDocuments({})),
      safeCount("Partnership Requests", () => PartnershipRequestModel.countDocuments({})),
      safeCount("Meeting Requests", () => MeetingRequestModel.countDocuments({})),
      safeCount("Pending Meetings", () =>
        MeetingRequestModel.countDocuments({ status: { $in: ["New", "Under Review"] } })
      ),
      safeCount("Total Leads", () => LeadModel.countDocuments({})),
      safeCount("Active Leads", () =>
        LeadModel.countDocuments({ stage: { $nin: ["Rejected", "Archived", "Completed"] } })
      ),
      safeCount("Pending Follow-ups", () => FollowUpModel.countDocuments({ completed: false })),
      safeCount("Completed Collaborations", () => LeadModel.countDocuments({ stage: "Completed" })),
      safeCount("Active Collaborations", () =>
        LeadModel.countDocuments({ stage: "Active Collaboration" })
      ),
      safeCount("Registered Users", () => UserModel.countDocuments({})),
      safeCount("Resumes Created", () => ResumeModel.countDocuments({})),
      safeCount("Cover Letters Created", () => CoverLetterModel.countDocuments({})),
      safeCount("PDF Downloads", () => AnalyticsModel.countDocuments({ event: "pdf_downloaded" })),
      safeCount("AI Requests", () => AiUsageModel.countDocuments({})),
      safeCount("AI Errors", () => AiUsageModel.countDocuments({ success: false })),
      safeCount("Unread Notifications", () => NotificationModel.countDocuments({ isRead: false })),
    ]);

    const [
      ideasByCategory,
      servicesBreakdown,
      leadsByStage,
      recentIdeas,
      recentContacts,
      recentServices,
      recentPartnerships,
      recentMeetings,
    ] = await Promise.all([
      BusinessIdeaModel.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]).catch(() => []),
      ServiceInquiryModel.aggregate([
        { $group: { _id: "$service", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]).catch(() => []),
      LeadModel.aggregate([
        { $group: { _id: "$stage", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]).catch(() => []),
      BusinessIdeaModel.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
      ContactInquiryModel.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
      ServiceInquiryModel.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
      PartnershipRequestModel.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
      MeetingRequestModel.find({ createdAt: { $gte: since } }).sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
    ]);

    // Also grab latest overall for Recent Submissions (regardless of date filter)
    const [latestIdeas, latestContacts, latestServices, latestPartnerships, latestMeetings] =
      await Promise.all([
        BusinessIdeaModel.find({}).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
        ContactInquiryModel.find({}).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
        ServiceInquiryModel.find({}).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
        PartnershipRequestModel.find({}).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
        MeetingRequestModel.find({}).sort({ createdAt: -1 }).limit(5).lean().catch(() => []),
      ]);

    const recentSubmissions = [
      ...(latestIdeas as Record<string, unknown>[]).map((d) => ({
        referenceId: String(d.referenceId || ""),
        submissionType: "idea" as const,
        typeLabel: "Business Idea",
        fullName: String(d.fullName || ""),
        email: String(d.email || ""),
        phone: String(d.phone || ""),
        title: String(d.ideaTitle || ""),
        status: String(d.status || "New"),
        createdAt: String(d.createdAt || ""),
      })),
      ...(latestContacts as Record<string, unknown>[]).map((d) => ({
        referenceId: String(d.referenceId || ""),
        submissionType: "contact" as const,
        typeLabel: "Contact Inquiry",
        fullName: String(d.fullName || ""),
        email: String(d.email || ""),
        phone: String(d.phone || ""),
        title: String(d.subject || ""),
        status: String(d.status || "New"),
        createdAt: String(d.createdAt || ""),
      })),
      ...(latestServices as Record<string, unknown>[]).map((d) => ({
        referenceId: String(d.referenceId || ""),
        submissionType: "service" as const,
        typeLabel: "Service Inquiry",
        fullName: String(d.fullName || ""),
        email: String(d.email || ""),
        phone: String(d.phone || ""),
        title: String(d.projectTitle || d.service || ""),
        status: String(d.status || "New"),
        createdAt: String(d.createdAt || ""),
      })),
      ...(latestPartnerships as Record<string, unknown>[]).map((d) => ({
        referenceId: String(d.referenceId || ""),
        submissionType: "partnership" as const,
        typeLabel: "Partnership",
        fullName: String(d.fullName || ""),
        email: String(d.email || ""),
        phone: String(d.phone || ""),
        title: String(d.companyName || ""),
        status: String(d.status || "New"),
        createdAt: String(d.createdAt || ""),
      })),
      ...(latestMeetings as Record<string, unknown>[]).map((d) => ({
        referenceId: String(d.referenceId || ""),
        submissionType: "meeting" as const,
        typeLabel: "Meeting Request",
        fullName: String(d.fullName || ""),
        email: String(d.email || ""),
        phone: String(d.phone || ""),
        title: String(d.meetingPurpose || ""),
        status: String(d.status || "New"),
        createdAt: String(d.createdAt || ""),
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    // Build real daily submission counts
    const dayCounts = new Map<string, number>();
    const allRecent = [
      ...(recentIdeas as Record<string, unknown>[]),
      ...(recentContacts as Record<string, unknown>[]),
      ...(recentServices as Record<string, unknown>[]),
      ...(recentPartnerships as Record<string, unknown>[]),
      ...(recentMeetings as Record<string, unknown>[]),
    ];
    for (const item of allRecent) {
      const dt = item.createdAt ? new Date(String(item.createdAt)) : null;
      if (!dt || Number.isNaN(dt.getTime())) continue;
      const key = dt.toISOString().slice(0, 10);
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    }
    const submissionTrends = Array.from(dayCounts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, count]) => ({ label, count }));

    const smtpDoc = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
      | { value?: { gmailEmail?: string; encryptedPassword?: string; enabled?: boolean } }
      | null;
    const smtpConfigured = Boolean(
      smtpDoc?.value?.gmailEmail && smtpDoc?.value?.encryptedPassword && smtpDoc?.value?.enabled !== false
    );
    const aiConfigured = Boolean(
      process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.length > 10
    );

    return NextResponse.json({
      kpis: {
        totalIdeas,
        newIdeas,
        totalContacts,
        totalServices,
        totalPartnerships,
        totalMeetings,
        pendingMeetings,
        totalLeads,
        activeLeads,
        pendingFollowUps,
        completedCollaborations,
        activeCollaborations,
        registeredUsers,
        totalResumes,
        totalCoverLetters,
        pdfDownloads,
        aiRequests,
        aiErrors,
        unreadNotifications,
      },
      charts: {
        byType: [
          { label: "Business Ideas", count: totalIdeas ?? 0 },
          { label: "Contact Inquiries", count: totalContacts ?? 0 },
          { label: "Service Inquiries", count: totalServices ?? 0 },
          { label: "Partnerships", count: totalPartnerships ?? 0 },
          { label: "Meetings", count: totalMeetings ?? 0 },
        ],
        ideasByCategory: ideasByCategory.map((r: { _id?: string; count: number }) => ({
          label: r._id || "Other",
          count: r.count,
        })),
        servicesBreakdown: servicesBreakdown.map((r: { _id?: string; count: number }) => ({
          label: r._id || "Other",
          count: r.count,
        })),
        leadsByStage: leadsByStage.map((r: { _id?: string; count: number }) => ({
          label: r._id || "New",
          count: r.count,
        })),
        submissionTrends,
      },
      recentSubmissions,
      warnings,
      config: {
        smtpConfigured,
        aiConfigured,
        mongodbConfigured: true,
      },
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[crm-overview] Unexpected error:", err);
    return NextResponse.json(
      { error: "Database connection failed while loading dashboard overview. Please retry." },
      { status: 500 }
    );
  }
}
