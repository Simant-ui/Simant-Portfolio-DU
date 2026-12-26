"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Handshake,
  Landmark,
  Layers,
  Loader2,
  Megaphone,
  MessageSquare,
  Rocket,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";
import {
  BUDGET_OPTIONS,
  BUSINESS_STAGES,
  COLLABORATION_CATEGORIES,
  COLLABORATION_REQUIREMENTS,
} from "@/lib/crm-constants";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Rocket, Handshake, Cpu, Code2, Globe, Smartphone, ShoppingBag, Layers,
  Workflow, Megaphone, TrendingUp, Calculator, Landmark, MessageSquare, Briefcase, Sparkles,
};

const WIZARD_STEPS = [
  "Personal Info",
  "Business Idea",
  "Collaboration",
  "Documents & AI",
  "Review & Submit",
];

interface Receipt {
  referenceId: string;
  category: string;
  status: string;
  email: string;
  submittedAt: string;
}

export default function BusinessCollaborationPage() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
    city: "",
    country: "Nepal",
    linkedin: "",
    website: "",
    ideaTitle: "",
    startupName: "",
    category: "Startup Ideas",
    shortSummary: "",
    detailedIdea: "",
    problemSolved: "",
    proposedSolution: "",
    targetCustomers: "",
    targetMarket: "",
    revenueModel: "",
    competitiveAdvantage: "",
    businessStage: "Just an Idea",
    collaborationTypes: [] as string[],
    estimatedBudget: "Not Decided Yet",
    expectedTimeline: "",
    teamSize: "",
    requiredSupport: "",
    preferredContact: "Email" as "Email" | "Phone" | "WhatsApp" | "Online Meeting",
    additionalMessage: "",
    consentToContact: false,
    honeypot: "",
  });

  // Optional AI assistant state
  const [aiAction, setAiAction] = useState("business-summary");
  const [aiConsent, setAiConsent] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState<{ result: string; disclaimer: string } | null>(null);

  const selectCategory = (cat: string) => {
    setForm((p) => ({ ...p, category: cat }));
    document.querySelector("#pitch-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleCollabType = (item: string) => {
    setForm((p) => ({
      ...p,
      collaborationTypes: p.collaborationTypes.includes(item)
        ? p.collaborationTypes.filter((x) => x !== item)
        : [...p.collaborationTypes, item],
    }));
  };

  const runBusinessAi = async () => {
    setAiLoading(true);
    setAiOutput(null);
    try {
      const ideaText = [form.ideaTitle, form.shortSummary, form.detailedIdea, form.problemSolved]
        .filter(Boolean)
        .join("\n\n");
      const res = await fetch("/api/business-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: aiAction, ideaText, category: form.category, consent: aiConsent }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiOutput({ result: "", disclaimer: json.error || "AI unavailable." });
      } else {
        setAiOutput({ result: json.result, disclaimer: json.disclaimer });
      }
    } catch {
      setAiOutput({ result: "", disclaimer: "Unable to reach AI service. You can submit manually." });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/business-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Submission failed. Please review your fields.");
        return;
      }
      setReceipt({
        referenceId: json.referenceId,
        category: json.category,
        status: json.status,
        email: json.email,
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

      {/* Hero */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 aurora-glow" />
        <div className="relative z-10 mx-auto max-w-6xl text-center space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 font-mono-tech text-xs text-cyan-500 dark:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Simant Business &amp; Innovation Hub
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
            Great Ideas Deserve <span className="text-gradient">Great Execution.</span>
          </h1>
          <p className="text-lg sm:text-xl font-medium text-[var(--text-primary)]">
            Have a Business Idea? Let&apos;s Build It Together.
          </p>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
            Whether you have a startup idea, an innovative product, a digital solution,
            or a new business opportunity, let&apos;s connect and explore how technology,
            creativity, and business strategy can turn your vision into reality.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#pitch-form"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white"
            >
              Pitch Your Idea <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/partnership"
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3 text-sm font-semibold hover:border-cyan-500/40"
            >
              Explore Partnership
            </Link>
            <Link
              href="/meeting-request"
              className="rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm font-semibold hover:border-violet-500/40"
            >
              Request a Meeting
            </Link>
          </div>
        </div>
      </section>

      {/* 16 Collaboration Opportunity Cards */}
      <section className="py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <h2 className="font-display text-3xl font-bold">Collaboration Opportunities</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Click any card to pre-select that category in the pitch form below.
              Submissions are reviewed individually; funding or partnership acceptance is not guaranteed.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COLLABORATION_CATEGORIES.map((cat) => {
              const Icon = ICONS[cat.icon] || Sparkles;
              const selected = form.category === cat.title;
              return (
                <button
                  key={cat.title}
                  type="button"
                  onClick={() => selectCategory(cat.title)}
                  className={cn(
                    "text-left rounded-2xl glass-card p-5 transition hover:-translate-y-0.5",
                    selected ? "border-violet-500 bg-violet-500/10" : "hover:border-cyan-500/40"
                  )}
                >
                  <Icon className="h-5 w-5 text-violet-400 mb-3" />
                  <h3 className="font-display text-sm font-bold">{cat.title}</h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">{cat.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Step Business Idea Submission Wizard */}
      <section id="pitch-form" className="py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-4xl">
          {receipt ? (
            <div className="glass-card rounded-3xl p-8 sm:p-10 text-center space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="font-display text-3xl font-bold">
                Your Idea Has Been Successfully Submitted!
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-xl mx-auto">
                Thank you for sharing your vision. Your business idea has been received
                and will be reviewed. I will contact you through your preferred
                communication method if there is a suitable opportunity to collaborate.
              </p>
              <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 p-5 text-left space-y-2 text-sm">
                <p><span className="text-[var(--text-secondary)]">Reference:</span> <strong className="font-mono-tech text-cyan-400">{receipt.referenceId}</strong></p>
                <p><span className="text-[var(--text-secondary)]">Category:</span> {receipt.category}</p>
                <p><span className="text-[var(--text-secondary)]">Status:</span> {receipt.status}</p>
                <p><span className="text-[var(--text-secondary)]">Email:</span> {receipt.email}</p>
                <p><span className="text-[var(--text-secondary)]">Date:</span> {new Date(receipt.submittedAt).toLocaleString()}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/" className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold">
                  Return to Homepage
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setStep(0);
                  }}
                  className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Submit Another Idea
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)] mb-2">
                  <span>Step {step + 1} of {WIZARD_STEPS.length} — {WIZARD_STEPS[step]}</span>
                  <span>No registration required</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all"
                    style={{ width: `${((step + 1) / WIZARD_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>

              {step === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Full Name *</label>
                    <input className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your full name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Email Address *</label>
                    <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Phone Number *</label>
                    <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+977 98..." />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">WhatsApp Number (Optional)</label>
                    <input className={inputCls} value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+977 98..." />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">City</label>
                    <input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Kathmandu" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Country</label>
                    <input className={inputCls} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">LinkedIn (Optional)</label>
                    <input className={inputCls} value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Existing Website (Optional)</label>
                    <input className={inputCls} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Business Idea Title *</label>
                      <input className={inputCls} value={form.ideaTitle} onChange={(e) => setForm({ ...form, ideaTitle: e.target.value })} placeholder="Give your idea a clear name" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Startup Name (Optional)</label>
                      <input className={inputCls} value={form.startupName} onChange={(e) => setForm({ ...form, startupName: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Category *</label>
                      <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                        {COLLABORATION_CATEGORIES.map((c) => (
                          <option key={c.title} value={c.title}>{c.title}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Current Business Stage</label>
                      <select className={inputCls} value={form.businessStage} onChange={(e) => setForm({ ...form, businessStage: e.target.value })}>
                        {BUSINESS_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Short Idea Summary *</label>
                    <textarea rows={2} className={inputCls} value={form.shortSummary} onChange={(e) => setForm({ ...form, shortSummary: e.target.value })} placeholder="Summarize your idea in 1–2 sentences..." />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Detailed Business Idea (Optional)</label>
                    <textarea rows={3} className={inputCls} value={form.detailedIdea} onChange={(e) => setForm({ ...form, detailedIdea: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <textarea rows={2} className={inputCls} placeholder="Problem Being Solved (optional)" value={form.problemSolved} onChange={(e) => setForm({ ...form, problemSolved: e.target.value })} />
                    <textarea rows={2} className={inputCls} placeholder="Proposed Solution (optional)" value={form.proposedSolution} onChange={(e) => setForm({ ...form, proposedSolution: e.target.value })} />
                    <input className={inputCls} placeholder="Target Customers (optional)" value={form.targetCustomers} onChange={(e) => setForm({ ...form, targetCustomers: e.target.value })} />
                    <input className={inputCls} placeholder="Proposed Revenue Model (optional)" value={form.revenueModel} onChange={(e) => setForm({ ...form, revenueModel: e.target.value })} />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium mb-2">What kind of collaboration are you looking for?</p>
                    <div className="flex flex-wrap gap-2">
                      {COLLABORATION_REQUIREMENTS.map((req) => {
                        const active = form.collaborationTypes.includes(req);
                        return (
                          <button
                            key={req}
                            type="button"
                            onClick={() => toggleCollabType(req)}
                            className={cn(
                              "rounded-full px-3 py-1.5 text-xs border transition",
                              active
                                ? "border-violet-500 bg-violet-500/15 text-violet-400"
                                : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                            )}
                          >
                            {req}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">Estimated Budget</label>
                      <select className={inputCls} value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}>
                        {BUDGET_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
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
                    <input className={inputCls} placeholder="Expected Timeline (e.g. 3 months)" value={form.expectedTimeline} onChange={(e) => setForm({ ...form, expectedTimeline: e.target.value })} />
                    <input className={inputCls} placeholder="Existing Team Size (optional)" value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: e.target.value })} />
                  </div>
                  <textarea rows={3} className={inputCls} placeholder="Required Support / Additional Message" value={form.requiredSupport} onChange={(e) => setForm({ ...form, requiredSupport: e.target.value })} />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-[var(--text-secondary)] flex gap-3">
                    <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0" />
                    <p>
                      Do not submit highly confidential trade secrets without appropriate
                      confidentiality arrangements. Supporting pitch decks or documents can
                      be shared securely after initial review.
                    </p>
                  </div>

                  {/* Optional AI Business Idea Assistant */}
                  <div className="rounded-2xl border border-violet-500/25 bg-violet-500/5 p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-violet-400" />
                      <h3 className="font-display text-base font-bold">Optional AI Business Idea Assistant</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select className={cn(inputCls, "sm:w-auto flex-1")} value={aiAction} onChange={(e) => setAiAction(e.target.value)}>
                        <option value="business-summary">Generate Professional Business Summary</option>
                        <option value="improve-description">Improve Business Idea Description</option>
                        <option value="target-customers">Identify Potential Target Customers</option>
                        <option value="revenue-models">Suggest Revenue Models</option>
                        <option value="swot-analysis">Preliminary SWOT Analysis</option>
                        <option value="risks">Identify Potential Risks</option>
                        <option value="roadmap">Preliminary Business Roadmap</option>
                        <option value="tech-requirements">Suggest Technical Requirements</option>
                      </select>
                      <button
                        type="button"
                        disabled={!aiConsent || aiLoading}
                        onClick={runBusinessAi}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                        Run AI Assistant
                      </button>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <input type="checkbox" checked={aiConsent} onChange={(e) => setAiConsent(e.target.checked)} />
                      I consent to sending my idea text to OpenAI for preliminary suggestions (not market research or financial advice).
                    </label>
                    {aiOutput && (
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-4 text-xs space-y-2">
                        {aiOutput.result && <p className="whitespace-pre-line">{aiOutput.result}</p>}
                        <p className="text-[11px] text-amber-400">{aiOutput.disclaimer}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold">Review Your Submission</h2>
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 p-5 text-sm space-y-2">
                    <p><strong>Name:</strong> {form.fullName} ({form.email})</p>
                    <p><strong>Phone:</strong> {form.phone}</p>
                    <p><strong>Idea Title:</strong> {form.ideaTitle}</p>
                    <p><strong>Category:</strong> {form.category} · <strong>Stage:</strong> {form.businessStage}</p>
                    <p><strong>Budget:</strong> {form.estimatedBudget} · <strong>Preferred Contact:</strong> {form.preferredContact}</p>
                    <p className="text-[var(--text-secondary)]">{form.shortSummary}</p>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentToContact}
                      onChange={(e) => setForm({ ...form, consentToContact: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span>
                      I consent to storing this submission securely and being contacted
                      regarding my business idea. See{" "}
                      <Link href="/privacy-policy" className="text-violet-400 underline">Privacy Policy</Link>.
                    </span>
                  </label>

                  {error && (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-400">
                      {error}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  disabled={step === 0}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2 text-sm disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                {step < WIZARD_STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1))}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--bg-main)]"
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting || !form.consentToContact}
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                    Submit Business Idea
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
