"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Handshake, Loader2 } from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";
import { PARTNERSHIP_TYPES } from "@/lib/crm-constants";

export default function PartnershipPage() {
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    website: "",
    partnershipType: PARTNERSHIP_TYPES[0] as string,
    businessBackground: "",
    proposedPartnership: "",
    expectedContribution: "",
    requiredSupport: "",
    expectedTimeline: "",
    additionalMessage: "",
    preferredContact: "Email" as "Email" | "Phone" | "WhatsApp" | "Online Meeting",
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
      const res = await fetch("/api/partnership-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to submit partnership request.");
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
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm focus:border-cyan-500 focus:outline-none";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-32 pb-20">
        {referenceId ? (
          <div className="glass-card rounded-3xl p-8 text-center space-y-5">
            <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
            <h1 className="font-display text-3xl font-bold">Partnership Request Received!</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Reference ID: <strong className="font-mono-tech text-cyan-400">{referenceId}</strong>
            </p>
            <Link href="/" className="inline-flex rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white">
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <Handshake className="h-5 w-5" />
              <span className="font-mono-tech text-xs uppercase tracking-widest">Collaboration</span>
            </div>
            <h1 className="font-display text-3xl font-bold">Business Partnership Request</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required className={inputCls} placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <input required className={inputCls} placeholder="Company / Organization *" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              <input required type="email" className={inputCls} placeholder="Email Address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required className={inputCls} placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className={inputCls} placeholder="Website (Optional)" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              <select className={inputCls} value={form.partnershipType} onChange={(e) => setForm({ ...form, partnershipType: e.target.value })}>
                {PARTNERSHIP_TYPES.map((pt) => <option key={pt} value={pt}>{pt}</option>)}
              </select>
            </div>
            <textarea rows={2} className={inputCls} placeholder="Business Background" value={form.businessBackground} onChange={(e) => setForm({ ...form, businessBackground: e.target.value })} />
            <textarea required rows={3} className={inputCls} placeholder="Proposed Partnership Details *" value={form.proposedPartnership} onChange={(e) => setForm({ ...form, proposedPartnership: e.target.value })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input className={inputCls} placeholder="Expected Contribution" value={form.expectedContribution} onChange={(e) => setForm({ ...form, expectedContribution: e.target.value })} />
              <input className={inputCls} placeholder="Expected Timeline" value={form.expectedTimeline} onChange={(e) => setForm({ ...form, expectedTimeline: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={form.consentToContact} onChange={(e) => setForm({ ...form, consentToContact: e.target.checked })} />
              I consent to being contacted regarding this partnership request.
            </label>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-semibold text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Handshake className="h-4 w-4" />}
              Submit Partnership Request
            </button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
