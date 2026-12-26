import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  BusinessIdeaModel,
  ContactInquiryModel,
  MeetingRequestModel,
  PartnershipRequestModel,
  ServiceInquiryModel,
} from "@/models/crm";
import { csvSafeCell } from "@/lib/crm-constants";

interface NormalizedSubmission {
  id: string;
  referenceId: string;
  submissionType: "idea" | "contact" | "service" | "partnership" | "meeting";
  typeLabel: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  title: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const typeFilter = searchParams.get("type") || "all";
  const statusFilter = searchParams.get("status") || "all";
  const priorityFilter = searchParams.get("priority") || "all";
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const format = searchParams.get("format") || "json";

  await connectDB();

  const [ideas, contacts, services, partnerships, meetings] = await Promise.all([
    typeFilter === "all" || typeFilter === "idea" ? BusinessIdeaModel.find({}).lean() : [],
    typeFilter === "all" || typeFilter === "contact" ? ContactInquiryModel.find({}).lean() : [],
    typeFilter === "all" || typeFilter === "service" ? ServiceInquiryModel.find({}).lean() : [],
    typeFilter === "all" || typeFilter === "partnership" ? PartnershipRequestModel.find({}).lean() : [],
    typeFilter === "all" || typeFilter === "meeting" ? MeetingRequestModel.find({}).lean() : [],
  ]);

  const rows: NormalizedSubmission[] = [];

  for (const d of ideas as Record<string, unknown>[]) {
    rows.push({
      id: String(d._id),
      referenceId: String(d.referenceId),
      submissionType: "idea",
      typeLabel: "Business Idea",
      fullName: String(d.fullName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      whatsapp: String(d.whatsapp || ""),
      title: String(d.ideaTitle || ""),
      category: String(d.category || ""),
      priority: String(d.priority || "Normal"),
      status: String(d.status || "New"),
      assignedTo: String(d.assignedTo || "Simant Shrestha"),
      isRead: Boolean(d.isRead),
      createdAt: String(d.createdAt || ""),
      updatedAt: String(d.updatedAt || ""),
    });
  }
  for (const d of contacts as Record<string, unknown>[]) {
    rows.push({
      id: String(d._id),
      referenceId: String(d.referenceId),
      submissionType: "contact",
      typeLabel: "Contact Inquiry",
      fullName: String(d.fullName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      whatsapp: String(d.whatsapp || ""),
      title: String(d.subject || ""),
      category: String(d.category || "General"),
      priority: String(d.priority || "Normal"),
      status: String(d.status || "New"),
      assignedTo: String(d.assignedTo || "Simant Shrestha"),
      isRead: Boolean(d.isRead),
      createdAt: String(d.createdAt || ""),
      updatedAt: String(d.updatedAt || ""),
    });
  }
  for (const d of services as Record<string, unknown>[]) {
    rows.push({
      id: String(d._id),
      referenceId: String(d.referenceId),
      submissionType: "service",
      typeLabel: "Service Inquiry",
      fullName: String(d.fullName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      whatsapp: String(d.whatsapp || ""),
      title: String(d.projectTitle || d.service || ""),
      category: String(d.service || ""),
      priority: String(d.priority || "Normal"),
      status: String(d.status || "New"),
      assignedTo: String(d.assignedTo || "Simant Shrestha"),
      isRead: Boolean(d.isRead),
      createdAt: String(d.createdAt || ""),
      updatedAt: String(d.updatedAt || ""),
    });
  }
  for (const d of partnerships as Record<string, unknown>[]) {
    rows.push({
      id: String(d._id),
      referenceId: String(d.referenceId),
      submissionType: "partnership",
      typeLabel: "Partnership",
      fullName: String(d.fullName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      whatsapp: String(d.whatsapp || ""),
      title: String(d.companyName || ""),
      category: String(d.partnershipType || ""),
      priority: String(d.priority || "Normal"),
      status: String(d.status || "New"),
      assignedTo: String(d.assignedTo || "Simant Shrestha"),
      isRead: Boolean(d.isRead),
      createdAt: String(d.createdAt || ""),
      updatedAt: String(d.updatedAt || ""),
    });
  }
  for (const d of meetings as Record<string, unknown>[]) {
    rows.push({
      id: String(d._id),
      referenceId: String(d.referenceId),
      submissionType: "meeting",
      typeLabel: "Meeting Request",
      fullName: String(d.fullName || ""),
      email: String(d.email || ""),
      phone: String(d.phone || ""),
      whatsapp: String(d.whatsapp || ""),
      title: String(d.meetingPurpose || ""),
      category: String(d.meetingType || ""),
      priority: String(d.priority || "Normal"),
      status: String(d.status || "New"),
      assignedTo: String(d.assignedTo || "Simant Shrestha"),
      isRead: Boolean(d.isRead),
      createdAt: String(d.createdAt || ""),
      updatedAt: String(d.updatedAt || ""),
    });
  }

  let filtered = rows.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;
    if (search) {
      const hay = `${r.referenceId} ${r.fullName} ${r.email} ${r.title} ${r.category}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (format === "csv") {
    const header = [
      "Reference ID",
      "Type",
      "Full Name",
      "Email",
      "Phone",
      "Title / Subject",
      "Category",
      "Priority",
      "Status",
      "Assigned To",
      "Submitted Date",
    ];
    const lines = [
      header.map(csvSafeCell).join(","),
      ...filtered.map((r) =>
        [
          r.referenceId,
          r.typeLabel,
          r.fullName,
          r.email,
          r.phone,
          r.title,
          r.category,
          r.priority,
          r.status,
          r.assignedTo,
          r.createdAt,
        ]
          .map(csvSafeCell)
          .join(",")
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="simant_submissions_export.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({
    total: filtered.length,
    submissions: filtered,
  });
}
