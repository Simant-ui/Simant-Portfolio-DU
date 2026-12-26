"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";
import { MEETING_TYPES } from "@/lib/crm-constants";

export default function MeetingRequestPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    meetingPurpose: "",
    preferredDate: "",
    preferredTime: "10:00",
    timeZone: "Asia/Kathmandu",
    meetingType: "Online Meeting" as "Phone Call" | "Online Meeting" | "In-person Meeting" | "WhatsApp Discussion",
    additionalMessage: "",
    consentToContact: true,
    honeypot: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/meeting-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit meeting request.");
        return;
      }
      setReferenceId(json.referenceId);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm focus:border-violet-500 focus:outline-none";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-32 pb-20">
        {referenceId ? (
          <div className="glass-card rounded-3xl p-8 text-center space-y-5">
            <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
            <h1 className="font-display text-3xl font-bold">Meeting Request Pending Review</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Your request is pending confirmation. Availability is confirmed manually by the administrator.
            </p>
            <p className="text-sm">Reference: <strong className="font-mono-tech text-cyan-400">{referenceId}</strong></p>
            <Link href="/" className="inline-flex rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white">
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-violet-400">
              <Calendar className="h-5 w-5" />
              <span className="font-mono-tech text-xs uppercase tracking-widest">Schedule</span>
            </div>
            <h1 className="font-display text-3xl font-bold">Request a Meeting</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Default time zone: <strong>Asia/Kathmandu</strong>. Requests remain pending until confirmed.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required className={inputCls} placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <input required type="email" className={inputCls} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required className={inputCls} placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <select className={inputCls} value={form.meetingType} onChange={(e) => setForm({ ...form, meetingType: e.target.value as typeof form.meetingType })}>
                {MEETING_TYPES.map((mt) => <option key={mt} value={mt}>{mt}</option>)}
              </select>
              <input required type="date" className={inputCls} value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
              <input required type="time" className={inputCls} value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} />
            </div>
            <input required className={inputCls} placeholder="Meeting Purpose *" value={form.meetingPurpose} onChange={(e) => setForm({ ...form, meetingPurpose: e.target.value })} />
            <textarea rows={3} className={inputCls} placeholder="Additional Message (optional)" value={form.additionalMessage} onChange={(e) => setForm({ ...form, additionalMessage: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={form.consentToContact} onChange={(e) => setForm({ ...form, consentToContact: e.target.checked })} />
              I consent to being contacted to confirm or reschedule this meeting.
            </label>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-semibold text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calendar className="h-4 w-4" />}
              Submit Meeting Request
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
