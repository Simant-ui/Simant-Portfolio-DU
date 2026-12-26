"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Clock,
  Download,
  Eye,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Users,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { formatDuration, formatNepalDate, formatNepalTime } from "@/lib/nepal-time";
import { cn } from "@/lib/utils";

interface SessionRow {
  sessionId: string;
  visitorId: string;
  name: string;
  email: string;
  country: string;
  region?: string;
  city: string;
  lat?: number | null;
  lon?: number | null;
  isp?: string;
  maskedIp?: string;
  deviceType: string;
  browser: string;
  os: string;
  currentPage: string;
  visitedPages: string[];
  trafficSource: string;
  durationSeconds: number;
  totalVisits: number;
  firstVisit: string;
  startedAt: string;
  lastActiveAt: string;
  online: boolean;
}

interface AnalyticsPayload {
  kpis: {
    totalVisitors: number;
    todayVisitors: number;
    yesterdayVisitors: number;
    activeVisitors: number;
    weeklyVisitors: number;
    monthlyVisitors: number;
    uniqueVisitors: number;
    returningVisitors: number;
    totalPageViews: number;
    avgDurationSeconds: number;
    mobileVisitors: number;
    desktopVisitors: number;
  };
  charts: {
    topPages: { label: string; count: number }[];
    devices: { label: string; count: number }[];
    browsers: { label: string; count: number }[];
    countries: { label: string; count: number }[];
    regions?: { label: string; count: number }[];
    cities?: { label: string; count: number }[];
    sources: { label: string; count: number }[];
  };
  sessions: SessionRow[];
  updatedAt: string;
}

function ChartCard({ title, items }: { title: string; items: { label: string; count: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="glass-card rounded-2xl p-5 space-y-3">
      <h2 className="font-display text-sm font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-secondary)]">No data yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="truncate pr-2 text-[var(--text-secondary)]">{it.label}</span>
                <span className="font-mono-tech font-semibold">{it.count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500"
                  style={{ width: `${Math.round((it.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ClientViewsInner() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SessionRow | null>(null);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/admin/client-views", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load(false);
    const id = window.setInterval(() => load(true), 5000);
    return () => window.clearInterval(id);
  }, []);

  if (loading && !data) {
    return <p className="text-sm text-[var(--text-secondary)]">Loading live visitor analytics...</p>;
  }
  if (!data) {
    return <p className="text-sm text-[var(--text-secondary)]">Unable to load visitor analytics.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          Live auto-refresh (5s) · Approximate IP location · Asia/Kathmandu
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => load(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <a
            href="/api/admin/client-views?format=csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold hover:border-cyan-500/40"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {/* 12 Real KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
        {[
          { label: "Total Visitors", value: data.kpis.totalVisitors, icon: Users },
          { label: "Today's Visitors", value: data.kpis.todayVisitors, icon: Activity },
          { label: "Yesterday", value: data.kpis.yesterdayVisitors, icon: Clock },
          { label: "Active Now", value: data.kpis.activeVisitors, icon: Globe },
          { label: "Weekly", value: data.kpis.weeklyVisitors, icon: Users },
          { label: "Monthly", value: data.kpis.monthlyVisitors, icon: Users },
          { label: "Unique Visitors", value: data.kpis.uniqueVisitors, icon: Users },
          { label: "Returning", value: data.kpis.returningVisitors, icon: RefreshCw },
          { label: "Total Page Views", value: data.kpis.totalPageViews, icon: Eye },
          { label: "Avg Duration", value: formatDuration(data.kpis.avgDurationSeconds), icon: Clock },
          { label: "Mobile Visitors", value: data.kpis.mobileVisitors, icon: Smartphone },
          { label: "Desktop Visitors", value: data.kpis.desktopVisitors, icon: Monitor },
        ].map((k) => (
          <div key={k.label} className="glass-card rounded-2xl p-4">
            <k.icon className="h-4 w-4 text-cyan-400 mb-2" />
            <p className="font-display text-xl font-bold">{k.value}</p>
            <p className="text-[11px] text-[var(--text-secondary)]">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Live Visitor Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-display text-sm font-bold">Live Visitors &amp; Sessions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Visitor ID</th>
                <th className="px-4 py-3">Visitor / Email</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Device / Browser</th>
                <th className="px-4 py-3">Current Page</th>
                <th className="px-4 py-3">Date (NPT)</th>
                <th className="px-4 py-3">Time (NPT)</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {data.sessions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-[var(--text-secondary)]">
                    No visitor sessions recorded yet. Open your homepage in another tab to see live tracking.
                  </td>
                </tr>
              ) : (
                data.sessions.map((s) => (
                  <tr key={s.sessionId} className="hover:bg-violet-500/5">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          s.online
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                            : "border-slate-500/30 bg-slate-500/10 text-slate-400"
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", s.online ? "bg-emerald-400" : "bg-slate-400")} />
                        {s.online ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono-tech whitespace-nowrap">{s.visitorId.slice(0, 12)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{s.name || "Guest Visitor"}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{s.email || "Not Available"}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{s.country}{s.city && s.city !== "Unknown" ? `, ${s.city}` : ""}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{s.deviceType} · {s.browser}</td>
                    <td className="px-4 py-3 font-mono-tech max-w-[160px] truncate">{s.currentPage}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatNepalDate(s.startedAt)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatNepalTime(s.startedAt)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDuration(s.durationSeconds)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelected(s)}
                        className="text-cyan-400 hover:underline font-semibold"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Approximate Visitor Location Map */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-400" />
            Visitor Location Map (Approximate IP-Based)
          </h2>
          <span className="text-[11px] text-[var(--text-secondary)]">
            No GPS requested · Raw IPs masked
          </span>
        </div>
        <div className="relative h-56 w-full rounded-xl border border-[var(--border-subtle)] bg-[#090914] overflow-hidden">
          <svg viewBox="0 0 360 180" className="h-full w-full opacity-90" aria-label="Approximate Visitor World Map">
            <defs>
              <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(139,92,246,0.12)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="360" height="180" fill="url(#mapGrid)" />
            <line x1="0" y1="90" x2="360" y2="90" stroke="rgba(34,211,238,0.18)" strokeDasharray="3 3" strokeWidth="0.6" />
            {data.sessions
              .filter((s) => typeof s.lat === "number" && typeof s.lon === "number")
              .map((s) => {
                const x = (s.lon! + 180);
                const y = (90 - s.lat!);
                return (
                  <g key={s.sessionId} className="cursor-pointer" onClick={() => setSelected(s)}>
                    <circle cx={x} cy={y} r="6" fill={s.online ? "rgba(16,185,129,0.28)" : "rgba(139,92,246,0.25)"} />
                    <circle cx={x} cy={y} r="2.6" fill={s.online ? "#10B981" : "#8B5CF6"}>
                      <title>{`${s.city}, ${s.region || ""} ${s.country} — ${s.isp || "ISP"} (${s.online ? "Online" : "Offline"})`}</title>
                    </circle>
                  </g>
                );
              })}
          </svg>
          {data.sessions.every((s) => typeof s.lat !== "number") && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
              Coordinates appear automatically for public IP visitors (localhost visits show Localhost / Dev).
            </div>
          )}
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <ChartCard title="Visitors by Country" items={data.charts.countries} />
        <ChartCard title="Visitors by Province / Region" items={data.charts.regions || []} />
        <ChartCard title="Visitors by City" items={data.charts.cities || []} />
        <ChartCard title="Most Visited Pages" items={data.charts.topPages} />
        <ChartCard title="Device Distribution" items={data.charts.devices} />
        <ChartCard title="Traffic Sources" items={data.charts.sources} />
      </div>

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-xs text-cyan-400">{selected.visitorId}</p>
                <h3 className="font-display text-xl font-bold">{selected.name || "Guest Visitor"}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{selected.email || "Not Available"}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-[var(--border-subtle)] p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 p-4">
              <p><strong>Location (Approx):</strong> {selected.city}, {selected.region || "Unknown"}, {selected.country}</p>
              <p><strong>ISP:</strong> {selected.isp || "Unknown"}</p>
              <p><strong>Masked IP:</strong> {selected.maskedIp || "Masked"}</p>
              <p><strong>Coordinates:</strong> {typeof selected.lat === "number" ? `${selected.lat.toFixed(2)}, ${selected.lon?.toFixed(2)}` : "N/A"}</p>
              <p><strong>Device:</strong> {selected.deviceType} ({selected.os})</p>
              <p><strong>Browser:</strong> {selected.browser}</p>
              <p><strong>Source:</strong> {selected.trafficSource}</p>
              <p><strong>Total Visits:</strong> {selected.totalVisits}</p>
              <p><strong>First Visit:</strong> {formatNepalDate(selected.firstVisit)} {formatNepalTime(selected.firstVisit)}</p>
              <p><strong>Last Active:</strong> {formatNepalDate(selected.lastActiveAt)} {formatNepalTime(selected.lastActiveAt)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold mb-1.5">Pages Visited ({selected.visitedPages.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {selected.visitedPages.map((pg) => (
                  <span key={pg} className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 font-mono-tech text-[11px]">
                    {pg}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminClientViewsPage() {
  return (
    <AdminShell title="Client Views" subtitle="Real-time anonymous visitor analytics (no visitor login required)">
      <ClientViewsInner />
    </AdminShell>
  );
}
