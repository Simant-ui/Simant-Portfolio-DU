"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Briefcase,
  Calendar,
  CalendarClock,
  FileText,
  Handshake,
  Inbox,
  Lightbulb,
  MessageSquare,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { statusBadgeClass } from "@/lib/crm-constants";
import { cn, formatRelativeDate } from "@/lib/utils";

interface Overview {
  kpis: {
    totalIdeas: number | null;
    newIdeas: number | null;
    totalContacts: number | null;
    totalServices: number | null;
    totalPartnerships: number | null;
    totalMeetings: number | null;
    pendingMeetings: number | null;
    totalLeads: number | null;
    activeLeads: number | null;
    pendingFollowUps: number | null;
    completedCollaborations: number | null;
    activeCollaborations: number | null;
    registeredUsers: number | null;
    totalResumes: number | null;
    totalCoverLetters: number | null;
    pdfDownloads: number | null;
    aiRequests: number | null;
    aiErrors: number | null;
    unreadNotifications: number | null;
  };
  charts: {
    byType: { label: string; count: number }[];
    ideasByCategory: { label: string; count: number }[];
    servicesBreakdown: { label: string; count: number }[];
    leadsByStage: { label: string; count: number }[];
    submissionTrends: { label: string; count: number }[];
  };
  recentSubmissions: {
    referenceId: string;
    submissionType: string;
    typeLabel: string;
    fullName: string;
    email: string;
    phone: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  warnings?: string[];
  config: {
    smtpConfigured: boolean;
    aiConfigured: boolean;
    mongodbConfigured: boolean;
  };
  updatedAt?: string;
}

function BarChartCard({
  title,
  items,
  emptyText = "No records yet.",
}: {
  title: string;
  items: { label: string; count: number }[];
  emptyText?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const hasAny = items.some((i) => i.count > 0);
  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <h2 className="font-display text-sm font-bold">{title}</h2>
      {!hasAny ? (
        <p className="text-xs text-[var(--text-secondary)] py-6 text-center">{emptyText}</p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[var(--text-secondary)] truncate pr-2">{item.label}</span>
                <span className="font-mono-tech font-semibold">{item.count}</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-300"
                  style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DashboardInner() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const loadOverview = async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/crm-overview?days=${days}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || `Failed to load dashboard overview (HTTP ${res.status}).`);
        return;
      }
      setData(json);
    } catch {
      setError("Network error while contacting the dashboard API. Please check your connection and retry.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview(false);
    const id = window.setInterval(() => loadOverview(true), 30_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const formatVal = (v: number | null) => (v === null ? "—" : String(v));

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            aria-label="Date range"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-medium"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
          {data?.updatedAt && (
            <span className="text-[11px] font-mono-tech text-[var(--text-secondary)]">
              Updated {formatRelativeDate(data.updatedAt)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => loadOverview(false)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-1.5 text-xs font-semibold hover:border-cyan-500/40 transition disabled:opacity-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Error State (keeps full layout intact + Retry) */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-500 dark:text-rose-300">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadOverview(false)}
            className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-semibold hover:bg-rose-500/25"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 space-y-3 animate-pulse">
                <div className="h-4 w-4 rounded bg-[var(--bg-elevated)]" />
                <div className="h-7 w-12 rounded bg-[var(--bg-elevated)]" />
                <div className="h-3 w-24 rounded bg-[var(--bg-elevated)]" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="glass-card rounded-2xl h-44 animate-pulse" />
            <div className="glass-card rounded-2xl h-44 animate-pulse" />
          </div>
        </div>
      ) : data ? (
        <>
          {data.warnings && data.warnings.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-600 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                Some metrics could not be loaded: <strong>{data.warnings.join(", ")}</strong>. Other cards reflect live database counts.
              </p>
            </div>
          )}

          {!data.config.smtpConfigured && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs text-[var(--text-secondary)]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
              <p>
                <strong>SMTP email not configured:</strong> Submissions are saved securely in MongoDB and logged in <code>emailLogs</code>. Add SMTP credentials to <code>.env.local</code> for live email alerts.
              </p>
            </div>
          )}

          {/* 12 Real KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { label: "Business Ideas", value: data.kpis.totalIdeas, icon: Lightbulb, href: "/admin/submissions?type=idea", accent: "text-violet-400" },
              { label: "Contact Inquiries", value: data.kpis.totalContacts, icon: MessageSquare, href: "/admin/submissions?type=contact", accent: "text-cyan-400" },
              { label: "Service Inquiries", value: data.kpis.totalServices, icon: Briefcase, href: "/admin/submissions?type=service", accent: "text-blue-400" },
              { label: "Partnership Requests", value: data.kpis.totalPartnerships, icon: Handshake, href: "/admin/submissions?type=partnership", accent: "text-emerald-400" },
              { label: "Meeting Requests", value: data.kpis.totalMeetings, icon: Calendar, href: "/admin/submissions?type=meeting", accent: "text-amber-400" },
              { label: "Total Leads", value: data.kpis.totalLeads, icon: TrendingUp, href: "/admin/leads", accent: "text-violet-400" },
              { label: "Pending Follow-ups", value: data.kpis.pendingFollowUps, icon: CalendarClock, href: "/admin/follow-ups", accent: "text-rose-400" },
              { label: "Cover Letters Created", value: data.kpis.totalCoverLetters, icon: FileText, href: "/admin/client-views", accent: "text-cyan-400" },
              { label: "Resumes Created", value: data.kpis.totalResumes, icon: FileText, href: "/resume-builder", accent: "text-violet-400" },
              { label: "PDF Downloads", value: data.kpis.pdfDownloads, icon: Activity, href: "/resume-builder", accent: "text-emerald-400" },
              { label: "AI Requests", value: data.kpis.aiRequests, icon: Sparkles, href: "/resume-builder", accent: "text-cyan-400" },
              { label: "Unread Notifications", value: data.kpis.unreadNotifications, icon: Bell, href: "/admin/submissions", accent: "text-amber-400" },
            ].map((kpi) => (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="glass-card rounded-2xl p-5 hover:border-violet-500/40 transition group"
              >
                <kpi.icon className={cn("h-4 w-4 mb-3", kpi.accent)} />
                <p className="font-display text-2xl sm:text-3xl font-bold">{formatVal(kpi.value)}</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1 group-hover:text-[var(--text-primary)] transition">
                  {kpi.label}
                </p>
              </Link>
            ))}
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <BarChartCard title="Submissions by Type" items={data.charts.byType} emptyText="No submissions recorded yet." />
            <BarChartCard title={`Submission Trend (Last ${days} Days)`} items={data.charts.submissionTrends} emptyText="No submissions during this period." />
            <BarChartCard title="Business Ideas by Category" items={data.charts.ideasByCategory} emptyText="No business ideas submitted yet." />
            <BarChartCard title="Leads by Pipeline Stage" items={data.charts.leadsByStage} emptyText="No leads created yet." />
          </div>

          {/* Recent Submissions Table */}
          <section className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-violet-400" />
                <h2 className="font-display text-sm font-bold">Recent Submissions</h2>
              </div>
              <Link
                href="/admin/submissions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-500 hover:underline"
              >
                View All Submissions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {data.recentSubmissions.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[var(--text-secondary)]">
                No submissions yet. New business ideas and inquiries will appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Subject / Idea Title</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {data.recentSubmissions.map((row) => (
                      <tr key={row.referenceId} className="hover:bg-violet-500/5">
                        <td className="px-4 py-3 font-mono-tech font-semibold whitespace-nowrap">{row.referenceId}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{row.typeLabel}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{row.fullName}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">{row.email}</p>
                        </td>
                        <td className="px-4 py-3 max-w-[240px] truncate">{row.title}</td>
                        <td className="px-4 py-3">
                          <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", statusBadgeClass(row.status))}>
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
                          {formatRelativeDate(row.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminShell
      title="Simant Admin Studio"
      subtitle="Business & Digital Platform Management"
    >
      <DashboardInner />
    </AdminShell>
  );
}
