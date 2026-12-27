"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";
import {
  DEFAULT_PROBLEM_CATEGORIES,
  detectUrgentSafety,
  SAFETY_NOTICE,
} from "@/lib/problem-constants";
import { formatNepalDate, formatNepalTime } from "@/lib/nepal-time";

export default function ProblemSolvingPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
    category: DEFAULT_PROBLEM_CATEGORIES[0] as string,
    title: "",
    description: "",
    duration: "",
    alreadyTried: "",
    expectedSupport: "",
    preferredContact: "Email" as "Email" | "Phone" | "WhatsApp" | "Online Meeting",
    consentToContact: false,
    aiConsent: false,
    honeypot: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    category: string;
    status: string;
    urgentSafetyFlag: boolean;
    submittedAt: string;
  } | null>(null);

  const urgentWarning = detectUrgentSafety(`${form.title} ${form.description}`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit. Please check your entries.");
        return;
      }
      setReceipt({
        referenceId: json.referenceId,
        category: json.category,
        status: json.status,
        urgentSafetyFlag: Boolean(json.urgentSafetyFlag),
        submittedAt: json.submittedAt,
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm focus:border-violet-500 focus:outline-none";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />

      <section className="relative pt-32 pb-12 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 aurora-glow" />
        <div className="relative z-10 mx-auto max-w-4xl text-center space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 font-mono-tech text-xs text-violet-500 dark:text-cyan-300">
            <HeartHandshake className="h-3.5 w-3.5" />
            Let&apos;s Find a Way Forward
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
            Every Problem Deserves <span className="text-gradient">a Solution.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
            Life, career, education, and business can present difficult challenges.
            Share your situation with us, and let&apos;s explore practical ways forward together.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 pb-24 space-y-6">
        {/* Safety & Boundaries Notice */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3 text-xs text-[var(--text-secondary)]">
          <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <p>{SAFETY_NOTICE}</p>
        </div>

        {(urgentWarning || receipt?.urgentSafetyFlag) && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 flex gap-3 text-xs text-rose-500 dark:text-rose-200">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">Immediate Safety Notice</p>
              <p>
                If you or someone else is in immediate danger, experiencing abuse, self-harm thoughts, or a medical emergency, please do <strong>not</strong> wait for an online reply. Contact your local emergency services, a qualified healthcare or mental health professional, or a trusted person right away.
              </p>
            </div>
          </div>
        )}

        {receipt ? (
          <div className="glass-card rounded-3xl p-8 text-center space-y-5">
            <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
            <h2 className="font-display text-3xl font-bold">
              Your Problem Has Been Submitted Successfully.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
              Thank you for sharing your situation. Your submission has been received and
              will be reviewed. We may contact you through your preferred communication
              method to discuss possible next steps.
            </p>
            <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 p-4 text-left text-xs space-y-1.5">
              <p><strong>Reference:</strong> <span className="font-mono-tech text-cyan-400">{receipt.referenceId}</span></p>
              <p><strong>Category:</strong> {receipt.category}</p>
              <p><strong>Status:</strong> {receipt.status}</p>
              <p><strong>Date (NPT):</strong> {formatNepalDate(receipt.submittedAt)}</p>
              <p><strong>Time (NPT):</strong> {formatNepalTime(receipt.submittedAt)}</p>
            </div>
            <Link href="/" className="inline-flex rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white">
              Return to Homepage
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <input
              type="text"
              name="honeypot"
              value={form.honeypot}
              onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name (Optional / Anonymous allowed)</label>
                <input className={inputCls} placeholder="Leave blank to stay anonymous" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email Address *</label>
                <input required type="email" className={inputCls} placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone Number (Optional)</label>
                <input className={inputCls} placeholder="+977 ..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">WhatsApp Number (Optional)</label>
                <input className={inputCls} placeholder="+977 ..." value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Problem Category *</label>
                <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {DEFAULT_PROBLEM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Preferred Contact Method</label>
                <select className={inputCls} value={form.preferredContact} onChange={(e) => setForm({ ...form, preferredContact: e.target.value as typeof form.preferredContact })}>
                  <option value="Email">Email</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Phone">Phone</option>
                  <option value="Online Meeting">Online Meeting</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Problem Title *</label>
              <input required className={inputCls} placeholder="Briefly summarize your challenge" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Detailed Problem Description *</label>
              <textarea required rows={4} className={inputCls} placeholder="Describe what you're facing (please avoid sharing passwords, bank details, or citizenship numbers)..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input className={inputCls} placeholder="How long has it existed? (optional)" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              <input className={inputCls} placeholder="What have you already tried? (optional)" value={form.alreadyTried} onChange={(e) => setForm({ ...form, alreadyTried: e.target.value })} />
            </div>

            <textarea rows={2} className={inputCls} placeholder="What kind of support or guidance are you hoping for? (optional)" value={form.expectedSupport} onChange={(e) => setForm({ ...form, expectedSupport: e.target.value })} />

            <div className="space-y-2 pt-1 text-xs text-[var(--text-secondary)]">
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={form.consentToContact} onChange={(e) => setForm({ ...form, consentToContact: e.target.checked })} className="mt-0.5" />
                <span>I consent to storing this submission privately so an administrator can review and contact me.</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={form.aiConsent} onChange={(e) => setForm({ ...form, aiConsent: e.target.checked })} className="mt-0.5" />
                <span>(Optional) I allow an administrator to use AI to help draft a supportive response.</span>
              </label>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !form.consentToContact}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Share Your Problem
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
