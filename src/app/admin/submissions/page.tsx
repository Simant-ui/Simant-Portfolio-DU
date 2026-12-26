"use client";

import React, { useEffect, useState } from "react";
import {
  Copy,
  Download,
  ExternalLink,
  Mail,
  Phone,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import {
  buildWhatsAppLink,
  PRIORITIES,
  priorityBadgeClass,
  statusBadgeClass,
  SUBMISSION_STATUSES,
} from "@/lib/crm-constants";
import { cn, formatRelativeDate } from "@/lib/utils";

interface SubmissionRow {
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
  isRead: boolean;
  createdAt: string;
}

function SubmissionsInner() {
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Slide-over detail drawer
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [detail, setDetail] = useState<any | null>(null);
  const [noteText, setNoteText] = useState("");
  const [aiDraft, setAiDraft] = useState<string | null>(null);

  const loadRows = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/submissions?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setRows(json.submissions || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("type");
    if (t) setTypeFilter(t);
  }, []);

  useEffect(() => {
    loadRows();
  }, [typeFilter, statusFilter]);

  const openDetail = async (type: string, ref: string) => {
    setAiDraft(null);
    const res = await fetch(`/api/admin/submissions/${type}/${ref}`);
    if (res.ok) {
      setDetail(await res.json());
      loadRows();
    }
  };

  const updateField = async (field: string, value: string) => {
    if (!detail) return;
    const { submissionType, referenceId } = detail.submission;
    await fetch(`/api/admin/submissions/${submissionType}/${referenceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    openDetail(submissionType, referenceId);
  };

  const addNote = async () => {
    if (!detail || !noteText.trim()) return;
    await fetch("/api/admin/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "note",
        referenceId: detail.submission.referenceId,
        submissionType: detail.submission.submissionType,
        content: noteText.trim(),
      }),
    });
    setNoteText("");
    openDetail(detail.submission.submissionType, detail.submission.referenceId);
  };

  const logComm = async (channel: string) => {
    if (!detail) return;
    await fetch("/api/admin/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "communication",
        referenceId: detail.submission.referenceId,
        submissionType: detail.submission.submissionType,
        channel,
        outcome: "Composer opened by admin (delivery not auto-confirmed).",
      }),
    });
    openDetail(detail.submission.submissionType, detail.submission.referenceId);
  };

  const convertToLead = async () => {
    if (!detail) return;
    const s = detail.submission;
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contactName: s.fullName,
        companyName: s.companyName || s.startupName || "",
        email: s.email,
        phone: s.phone,
        whatsapp: s.whatsapp || s.phone,
        leadSource: s.submissionType,
        relatedType: s.submissionType,
        relatedReferenceId: s.referenceId,
        businessCategory: s.category || s.service || s.partnershipType || "",
        title: s.ideaTitle || s.projectTitle || s.subject || s.meetingPurpose || s.companyName || "",
        priority: s.priority,
        stage: "New",
      }),
    });
    const json = await res.json();
    alert(res.ok ? `Lead created: ${json.lead?.leadCode}` : json.error || "Could not convert.");
  };

  const deleteSubmission = async () => {
    if (!detail || !confirm(`Permanently delete ${detail.submission.referenceId}?`)) return;
    await fetch(`/api/admin/submissions/${detail.submission.submissionType}/${detail.submission.referenceId}`, {
      method: "DELETE",
    });
    setDetail(null);
    loadRows();
  };

  const summarizeWithAi = async () => {
    if (!detail) return;
    const s = detail.submission;
    const text = s.shortSummary || s.detailedIdea || s.projectDescription || s.proposedPartnership || s.message || s.meetingPurpose || "";
    const res = await fetch("/api/business-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "business-summary", ideaText: text, consent: true }),
    });
    const json = await res.json();
    setAiDraft(json.result || json.error || "No AI summary generated.");
  };

  return (
    <>
      {/* Toolbar */}
      <div className="glass-card rounded-2xl p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadRows()}
            placeholder="Search reference, name, email, title..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-9 pr-3 py-2 text-xs focus:border-violet-500 focus:outline-none"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
          <option value="all">All Types</option>
          <option value="idea">Business Ideas</option>
          <option value="contact">Contact Inquiries</option>
          <option value="service">Service Inquiries</option>
          <option value="partnership">Partnerships</option>
          <option value="meeting">Meetings</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
          <option value="all">All Statuses</option>
          {SUBMISSION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
        <a
          href="/api/admin/submissions?format=csv"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold hover:border-cyan-500/40"
        >
          <Download className="h-3.5 w-3.5" /> CSV
        </a>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3">Ref ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Title / Subject</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-secondary)]">Loading submissions...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-secondary)]">No matching submissions found.</td></tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.referenceId}
                    onClick={() => openDetail(row.submissionType, row.referenceId)}
                    className={cn(
                      "cursor-pointer transition hover:bg-violet-500/5",
                      !row.isRead && "bg-cyan-500/5"
                    )}
                  >
                    <td className="px-4 py-3 font-mono-tech font-semibold whitespace-nowrap">
                      {!row.isRead && <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 mr-2" />}
                      {row.referenceId}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.typeLabel}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{row.fullName}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{row.email}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[260px] truncate">{row.title}</td>
                    <td className="px-4 py-3"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", priorityBadgeClass(row.priority))}>{row.priority}</span></td>
                    <td className="px-4 py-3"><span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium whitespace-nowrap", statusBadgeClass(row.status))}>{row.status}</span></td>
                    <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">{formatRelativeDate(row.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Detail Drawer */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[var(--bg-secondary)] border-l border-[var(--border-subtle)] h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs text-cyan-400">{detail.submission.referenceId}</p>
                <h2 className="font-display text-2xl font-bold mt-1">{detail.submission.fullName}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{detail.submission.email} · {detail.submission.phone}</p>
              </div>
              <button type="button" onClick={() => setDetail(null)} className="rounded-lg border border-[var(--border-subtle)] p-2">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Direct Contact Buttons */}
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${detail.submission.email}?subject=Re: ${encodeURIComponent(detail.submission.referenceId)}`}
                onClick={() => logComm("Email Sent")}
                className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
              <a
                href={buildWhatsAppLink(detail.submission.whatsapp || detail.submission.phone, detail.submission.fullName)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => logComm("WhatsApp Contact Attempt")}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" /> WhatsApp
              </a>
              {detail.submission.phone && (
                <a
                  href={`tel:${detail.submission.phone}`}
                  onClick={() => logComm("Phone Call")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              )}
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(`${detail.submission.fullName} <${detail.submission.email}> ${detail.submission.phone || ""}`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              <button
                type="button"
                onClick={convertToLead}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-400"
              >
                <TrendingUp className="h-3.5 w-3.5" /> Convert to Lead
              </button>
              <button
                type="button"
                onClick={deleteSubmission}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 px-3 py-1.5 text-xs text-rose-400 ml-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Status & Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Status</label>
                <select value={detail.submission.status} onChange={(e) => updateField("status", e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
                  {SUBMISSION_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">Priority</label>
                <select value={detail.submission.priority} onChange={(e) => updateField("priority", e.target.value)} className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* Full Original Details */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 p-4 text-xs space-y-2">
              {Object.entries(detail.submission)
                .filter(([k, v]) => v && !["_id", "id", "__v", "attachments", "honeypot", "isRead", "consentToContact"].includes(k))
                .map(([k, v]) => (
                  <p key={k}>
                    <span className="font-mono-tech text-[var(--text-secondary)] capitalize">{k}: </span>
                    <span className="whitespace-pre-line">{Array.isArray(v) ? v.join(", ") : String(v)}</span>
                  </p>
                ))}
            </div>

            {/* AI Admin Summary */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={summarizeWithAi}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500/15 border border-violet-500/30 px-3.5 py-2 text-xs font-semibold text-violet-400"
              >
                <Sparkles className="h-3.5 w-3.5" /> Summarize with AI
              </button>
              {aiDraft && (
                <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 text-xs whitespace-pre-line">
                  {aiDraft}
                </div>
              )}
            </div>

            {/* Private Admin Notes */}
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="font-display text-sm font-bold">Private Admin Notes</h3>
              <div className="flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write a private internal note..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs"
                />
                <button type="button" onClick={addNote} className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white">
                  Save
                </button>
              </div>
              {detail.notes?.map((n: { id: string; content: string; adminName: string; createdAt: string }) => (
                <div key={n.id} className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs">
                  <p>{n.content}</p>
                  <p className="text-[10px] text-[var(--text-secondary)] mt-1">{n.adminName} · {formatRelativeDate(n.createdAt)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function AdminSubmissionsPage() {
  return (
    <AdminShell title="All Submissions" subtitle="Unified Inbox across Business Ideas, Inquiries, Partnerships & Meetings">
      <SubmissionsInner />
    </AdminShell>
  );
}
