"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { buildWhatsAppLink } from "@/lib/crm-constants";
import {
  DEFAULT_PROBLEM_CATEGORIES,
  PROBLEM_PRIORITIES,
  PROBLEM_STATUSES,
} from "@/lib/problem-constants";
import { formatNepalDate, formatNepalTime } from "@/lib/nepal-time";
import { cn } from "@/lib/utils";

interface ProblemRow {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp: string;
  category: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  urgentSafetyFlag?: boolean;
  isRead: boolean;
  aiConsent?: boolean;
  createdAt: string;
}

function ProblemsInner() {
  const [problems, setProblems] = useState<ProblemRow[]>([]);
  const [stats, setStats] = useState({ total: 0, today: 0, newCount: 0, underReview: 0, replied: 0, inProgress: 0, resolved: 0, closed: 0, pendingFollowUps: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [detail, setDetail] = useState<any | null>(null);
  const [replyText, setReplyText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const loadList = async (silent = false) => {
    if (!silent) setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/problems?${params.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setProblems(json.problems || []);
      setStats(json.stats || stats);
    }
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    loadList(false);
    const id = window.setInterval(() => loadList(true), 8000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const openDetail = async (ref: string) => {
    const res = await fetch(`/api/admin/problems/${ref}`, { cache: "no-store" });
    if (res.ok) {
      setDetail(await res.json());
      setReplyText("");
      loadList(true);
    }
  };

  const patchField = async (field: string, value: string) => {
    if (!detail) return;
    const ref = detail.problem.referenceId;
    const res = await fetch(`/api/admin/problems/${ref}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      flash(`Updated ${field}.`);
      openDetail(ref);
    }
  };

  const generateAiReply = async () => {
    if (!detail) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/problems/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "ai", referenceId: detail.problem.referenceId }),
      });
      const json = await res.json();
      if (!res.ok) flash(json.error || "AI unavailable.");
      else setReplyText(json.draft || "");
    } finally {
      setBusy(false);
    }
  };

  const sendEmailReply = async () => {
    if (!detail || !replyText.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/problems/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "email",
          referenceId: detail.problem.referenceId,
          to: detail.problem.email,
          content: replyText.trim(),
        }),
      });
      const json = await res.json();
      flash(res.ok ? json.message : json.error || "Failed to send email.");
      if (res.ok) {
        setReplyText("");
        openDetail(detail.problem.referenceId);
      }
    } finally {
      setBusy(false);
    }
  };

  const saveNote = async () => {
    if (!detail || !noteText.trim()) return;
    const res = await fetch("/api/admin/problems/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "note", referenceId: detail.problem.referenceId, content: noteText.trim() }),
    });
    if (res.ok) {
      setNoteText("");
      flash("Private note saved.");
      openDetail(detail.problem.referenceId);
    }
  };

  const removeProblem = async () => {
    if (!detail || !confirm(`Permanently delete ${detail.problem.referenceId}?`)) return;
    const res = await fetch(`/api/admin/problems/${detail.problem.referenceId}`, { method: "DELETE" });
    if (res.ok) {
      setDetail(null);
      flash("Deleted.");
      loadList(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {[
          ["Total Problems", stats.total],
          ["Today", stats.today],
          ["New", stats.newCount],
          ["Under Review", stats.underReview],
          ["Resolved", stats.resolved],
        ].map(([label, val]) => (
          <div key={String(label)} className="glass-card rounded-2xl p-4">
            <p className="font-display text-2xl font-bold">{val}</p>
            <p className="text-[11px] text-[var(--text-secondary)]">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadList(false)}
            placeholder="Search reference, name, email, title..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] pl-9 pr-3 py-2 text-xs"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
          <option value="all">All Categories</option>
          {DEFAULT_PROBLEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
          <option value="all">All Statuses</option>
          {PROBLEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <a href="/api/admin/problems?format=csv" className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold">
          <Download className="h-3.5 w-3.5" /> CSV
        </a>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3">Ref ID</th>
                <th className="px-4 py-3">Name / Email</th>
                <th className="px-4 py-3">Problem Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date (NPT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--text-secondary)]">Loading problems...</td></tr>
              ) : problems.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-[var(--text-secondary)]">No problem submissions yet.</td></tr>
              ) : (
                problems.map((p) => (
                  <tr key={p.referenceId} onClick={() => openDetail(p.referenceId)} className={cn("cursor-pointer hover:bg-violet-500/5", !p.isRead && "bg-cyan-500/5")}>
                    <td className="px-4 py-3 font-mono-tech font-semibold whitespace-nowrap">
                      {p.urgentSafetyFlag && <AlertTriangle className="h-3.5 w-3.5 text-rose-400 inline mr-1" />}
                      {p.referenceId}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{p.fullName || "Anonymous"}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{p.email}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[240px] truncate">{p.title}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{p.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{p.priority}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{p.status}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-[var(--text-secondary)]">
                      {formatNepalDate(p.createdAt)} {formatNepalTime(p.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Slide-over */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[var(--bg-secondary)] border-l border-[var(--border-subtle)] h-full overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-xs text-cyan-400">{detail.problem.referenceId}</p>
                <h2 className="font-display text-2xl font-bold">{detail.problem.title}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{detail.problem.fullName || "Anonymous"} · {detail.problem.email}</p>
              </div>
              <button type="button" onClick={() => setDetail(null)} className="rounded-lg border border-[var(--border-subtle)] p-2">
                <X className="h-4 w-4" />
              </button>
            </div>

            {detail.problem.urgentSafetyFlag && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-400 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Flagged for urgent safety review. Do not rely solely on AI.
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${detail.problem.email}?subject=Re: ${encodeURIComponent(detail.problem.referenceId)}`} className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white">
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
              {(detail.problem.whatsapp || detail.problem.phone) && (
                <a href={buildWhatsAppLink(detail.problem.whatsapp || detail.problem.phone, detail.problem.fullName)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white">
                  <ExternalLink className="h-3.5 w-3.5" /> WhatsApp
                </a>
              )}
              {detail.problem.phone && (
                <a href={`tel:${detail.problem.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold">
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              )}
              <button type="button" onClick={removeProblem} className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 px-3 py-1.5 text-xs text-rose-400 ml-auto">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select value={detail.problem.status} onChange={(e) => patchField("status", e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
                {PROBLEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select value={detail.problem.priority} onChange={(e) => patchField("priority", e.target.value)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs">
                {PROBLEM_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 p-4 text-xs space-y-2">
              <p><strong>Category:</strong> {detail.problem.category}</p>
              <p className="whitespace-pre-line"><strong>Description:</strong> {detail.problem.description}</p>
              {detail.problem.expectedSupport && <p><strong>Expected Support:</strong> {detail.problem.expectedSupport}</p>}
              {detail.problem.alreadyTried && <p><strong>Already Tried:</strong> {detail.problem.alreadyTried}</p>}
            </div>

            {/* Reply Composer + AI Draft */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold">Email Reply Composer</h3>
                <button type="button" disabled={busy} onClick={generateAiReply} className="inline-flex items-center gap-1 rounded-lg bg-violet-500/15 border border-violet-500/30 px-3 py-1 text-[11px] font-semibold text-violet-400">
                  <Sparkles className="h-3 w-3" /> Generate AI Draft
                </button>
              </div>
              <textarea rows={4} value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write or review your email reply..." className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3 text-xs" />
              <button type="button" disabled={busy || !replyText.trim()} onClick={sendEmailReply} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send Email via SMTP
              </button>
            </div>

            {/* Private Notes */}
            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <h3 className="font-display text-sm font-bold">Private Notes &amp; History</h3>
              <div className="flex gap-2">
                <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add private admin note..." className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs" />
                <button type="button" onClick={saveNote} className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white">Save</button>
              </div>
              {detail.responses?.map((r: { id: string; channel: string; content: string; isPrivateNote: boolean; createdAt: string }) => (
                <div key={r.id} className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs">
                  <p className="font-mono-tech text-[10px] text-cyan-400 mb-1">{r.isPrivateNote ? "Private Note" : r.channel} · {formatNepalDate(r.createdAt)} {formatNepalTime(r.createdAt)}</p>
                  <p className="whitespace-pre-line">{r.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProblemsPage() {
  return (
    <AdminShell title="Problem Management" subtitle="Review, reply, and track Life Problem Solving Hub submissions">
      <ProblemsInner />
    </AdminShell>
  );
}
