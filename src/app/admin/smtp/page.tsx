"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail, Save, Send, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";

function SmtpInner() {
  const [gmailEmail, setGmailEmail] = useState("");
  const [appPassword, setAppPassword] = useState("");
  const [fromName, setFromName] = useState("Simant Shrestha");
  const [enabled, setEnabled] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/smtp", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setGmailEmail(json.gmailEmail || "");
      setFromName(json.fromName || "Simant Shrestha");
      setEnabled(json.enabled !== false);
      setHasPassword(Boolean(json.hasPassword));
      setTestTo(json.gmailEmail || "");
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/smtp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gmailEmail, appPassword, fromName, enabled }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Failed to save SMTP settings." });
      } else {
        setFeedback({ type: "ok", text: json.message });
        setAppPassword("");
        setHasPassword(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const sendTest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/smtp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testTo }),
      });
      const json = await res.json();
      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.ok ? json.message : json.error || "Test email failed.",
      });
    } finally {
      setTesting(false);
    }
  };

  const clearConfig = async () => {
    if (!confirm("Remove stored SMTP credentials?")) return;
    const res = await fetch("/api/admin/smtp", { method: "DELETE" });
    if (res.ok) {
      setGmailEmail("");
      setAppPassword("");
      setHasPassword(false);
      setFeedback({ type: "ok", text: "SMTP configuration cleared." });
    }
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm focus:border-cyan-500 focus:outline-none";

  return (
    <div className="max-w-2xl space-y-6">
      {loading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading SMTP settings...</p>
      ) : (
        <>
          <form onSubmit={save} className="glass-card rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 text-cyan-400" />
                <h2 className="font-display text-lg font-bold">Gmail SMTP Configuration</h2>
              </div>
              {hasPassword && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Saved &amp; Encrypted
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Host (<code>smtp.gmail.com</code>), port (<code>465</code>), and SSL/TLS encryption are handled automatically on the server. Your Google App Password is encrypted with AES-256-GCM in MongoDB and never displayed back.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Gmail Email Address *</label>
                <input required type="email" value={gmailEmail} onChange={(e) => setGmailEmail(e.target.value)} placeholder="yourname@gmail.com" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Google App Password {hasPassword ? "(leave blank to keep current)" : "*"}
                </label>
                <input
                  type="password"
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
                  placeholder="16-character Google App Password"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Sender Display Name</label>
                <input value={fromName} onChange={(e) => setFromName(e.target.value)} className={inputCls} />
              </div>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] pt-1">
                <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                Enable automatic email notifications for new submissions
              </label>
            </div>

            {feedback && (
              <div
                className={
                  feedback.type === "ok"
                    ? "rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-400"
                    : "rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400"
                }
              >
                {feedback.text}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-xs font-semibold text-white"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save SMTP Settings
              </button>
              {hasPassword && (
                <button
                  type="button"
                  onClick={clearConfig}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 px-4 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </button>
              )}
            </div>
          </form>

          {/* Send Test Email */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h3 className="font-display text-base font-bold">Send Test Email</h3>
            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                value={testTo}
                onChange={(e) => setTestTo(e.target.value)}
                placeholder="recipient@example.com"
                className="flex-1 min-w-[200px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2 text-xs"
              />
              <button
                type="button"
                disabled={testing || !hasPassword}
                onClick={sendTest}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20 disabled:opacity-50"
              >
                {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send Test
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminSmtpPage() {
  return (
    <AdminShell title="Email & SMTP Settings" subtitle="Configure Gmail SMTP securely from the admin panel (AES-256 encrypted)">
      <SmtpInner />
    </AdminShell>
  );
}
