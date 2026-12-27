"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Briefcase,
  Calendar,
  CalendarClock,
  CheckCheck,
  Handshake,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Shield,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";
import { SSMonogram } from "@/components/ss-monogram";
import { cn, formatRelativeDate } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

const SIDEBAR_GROUPS = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Client Views", href: "/admin/client-views", icon: TrendingUp },
    ],
  },
  {
    title: "Business Management",
    items: [
      { label: "All Submissions", href: "/admin/submissions", icon: Inbox },
      { label: "Business Ideas", href: "/admin/submissions?type=idea", icon: Lightbulb },
      { label: "Contact Inquiries", href: "/admin/submissions?type=contact", icon: MessageSquare },
      { label: "Service Inquiries", href: "/admin/submissions?type=service", icon: Briefcase },
      { label: "Partnerships", href: "/admin/submissions?type=partnership", icon: Handshake },
      { label: "Meeting Requests", href: "/admin/submissions?type=meeting", icon: Calendar },
      { label: "Leads & Kanban", href: "/admin/leads", icon: TrendingUp },
      { label: "Follow-ups", href: "/admin/follow-ups", icon: CalendarClock },
      { label: "Website CMS", href: "/admin/cms", icon: Shield },
      { label: "Email & SMTP", href: "/admin/smtp", icon: MessageSquare },
    ],
  },
  {
    title: "Problem Management",
    items: [
      { label: "All Problems", href: "/admin/problems", icon: Lightbulb },
    ],
  },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const checkSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const json = await res.json();
      setIsAdmin(json.user?.role === "admin");
    } catch {
      setIsAdmin(false);
    } finally {
      setAuthChecked(true);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/admin/notifications");
      if (!res.ok) return;
      const json = await res.json();
      setUnreadCount(json.unreadCount || 0);
      setNotifications(json.notifications || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setMounted(true);
    checkSession();
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetchNotifications();
    const id = window.setInterval(fetchNotifications, 30_000);
    return () => window.clearInterval(id);
  }, [isAdmin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Invalid credentials.");
        return;
      }
      if (json.user?.role !== "admin") {
        await fetch("/api/auth/logout", { method: "POST" });
        setLoginError("Only administrator accounts may access Simant Admin Studio.");
        return;
      }
      setEmail("");
      setPassword("");
      setIsAdmin(true);
    } catch {
      setLoginError("Network error. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    fetchNotifications();
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setIsAdmin(false);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center text-sm text-[var(--text-secondary)]">
        Checking administrator session...
      </div>
    );
  }

  // Admin-only Sign In Screen (NO registration option)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex items-center justify-center px-4">
        <div className="w-full max-w-md glass-card rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <SSMonogram className="h-10 w-10" />
            <div>
              <h1 className="font-display text-xl font-bold">Simant Admin Studio</h1>
              <p className="text-xs text-[var(--text-secondary)]">Authorized Administrator Login Only</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium mb-1">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-medium mb-1">Password</label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm focus:border-cyan-500 focus:outline-none"
              />
            </div>
            {loginError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-semibold text-white"
            >
              {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              Sign In as Admin
            </button>
          </form>

          <Link href="/" className="block text-center text-xs text-[var(--text-secondary)] hover:text-violet-400">
            ← Return to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-col transition-transform lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <SSMonogram className="h-8 w-8" />
            <div>
              <p className="font-display text-sm font-bold leading-none">Admin Studio</p>
              <p className="text-[10px] font-mono-tech text-[var(--text-secondary)] mt-0.5">CRM &amp; Platform</p>
            </div>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition",
                        active
                          ? "bg-violet-500/15 text-violet-500 dark:text-cyan-300"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <p className="px-3 mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
              Public Site
            </p>
            <div className="space-y-0.5">
              <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <Shield className="h-4 w-4" /> View Live Portfolio
              </Link>
              <Link href="/resume-builder" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <Briefcase className="h-4 w-4" /> AI Resume Studio
              </Link>
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] py-2 text-xs font-medium hover:border-rose-500/40 hover:text-rose-400 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg border border-[var(--border-subtle)]">
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate">
              <h1 className="font-display text-base sm:text-lg font-bold truncate">{title}</h1>
              {subtitle && <p className="text-[11px] text-[var(--text-secondary)] truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
            >
              {mounted ? (theme === "dark" ? <Sun className="h-4 w-4 text-cyan-300" /> : <Moon className="h-4 w-4 text-violet-700" />) : <Sun className="h-4 w-4 opacity-50" />}
            </button>

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl glass-surface p-3 shadow-2xl z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-bold">Notifications</span>
                    <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline">
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)] py-4 text-center">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href || "/admin/submissions"}
                          onClick={() => setNotifOpen(false)}
                          className={cn(
                            "block rounded-xl p-2.5 text-xs transition hover:bg-[var(--bg-elevated)]",
                            !n.isRead && "bg-violet-500/10 border border-violet-500/20"
                          )}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="text-[var(--text-secondary)] mt-0.5 line-clamp-2">{n.description}</p>
                          <p className="text-[10px] font-mono-tech text-[var(--text-secondary)] mt-1">{formatRelativeDate(n.createdAt)}</p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
