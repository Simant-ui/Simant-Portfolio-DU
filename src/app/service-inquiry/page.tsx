"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";
import { BUDGET_OPTIONS, CRM_SERVICES } from "@/lib/crm-constants";

export default function ServiceInquiryPage() {
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    whatsapp: "",
    service: CRM_SERVICES[0] as string,
    projectTitle: "",
    projectDescription: "",
    projectRequirements: "",
    estimatedBudget: "Not Decided Yet",
    expectedTimeline: "",
    preferredContact: "Email" as "Email" | "Phone" | "WhatsApp" | "Online Meeting",
    additionalMessage: "",
    consentToContact: true,
    honeypot: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const svc = params.get("service");
    if (svc) setForm((p) => ({ ...p, service: svc }));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/service-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit service inquiry.");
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
            <h1 className="font-display text-3xl font-bold">Service Inquiry Received!</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Reference ID: <strong className="font-mono-tech text-cyan-400">{referenceId}</strong>
            </p>
            <Link href="/" className="inline-flex rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white">
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <h1 className="font-display text-3xl font-bold">Request a Service</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Share your project scope and goals. Every inquiry is stored securely with a unique tracking reference.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required className={inputCls} placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <input className={inputCls} placeholder="Company Name (Optional)" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              <input required type="email" className={inputCls} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required className={inputCls} placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <select className={inputCls} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
                {CRM_SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className={inputCls} value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}>
                {BUDGET_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <input required className={inputCls} placeholder="Project Title *" value={form.projectTitle} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} />
            <textarea required rows={3} className={inputCls} placeholder="Project Description *" value={form.projectDescription} onChange={(e) => setForm({ ...form, projectDescription: e.target.value })} />
            <textarea rows={2} className={inputCls} placeholder="Requirements / Timeline / Additional Message" value={form.projectRequirements} onChange={(e) => setForm({ ...form, projectRequirements: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={form.consentToContact} onChange={(e) => setForm({ ...form, consentToContact: e.target.checked })} />
              I consent to being contacted regarding this service inquiry.
            </label>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-semibold text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Submit Service Inquiry
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
