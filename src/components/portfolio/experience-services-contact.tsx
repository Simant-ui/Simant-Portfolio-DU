"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  Building2,
  Calculator,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Layout,
  LineChart,
  Loader2,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Send,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
} from "lucide-react";
import { BRAND, SERVICES_LIST } from "@/lib/constants";
import { usePortfolioData } from "./portfolio-data-provider";
import { SSMonogram } from "@/components/ss-monogram";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu,
  Layout,
  Smartphone,
  ShoppingBag,
  Workflow,
  Megaphone,
  LineChart,
  Calculator,
};

export function ExperienceSection() {
  const { experiences, education, sectionVisibility } = usePortfolioData();
  const visibleExp = sectionVisibility.experience !== false ? experiences : [];
  const visibleEdu = sectionVisibility.education !== false ? education : [];

  // Hide section completely when no visible published education or employment records exist
  if (visibleExp.length === 0 && visibleEdu.length === 0) return null;

  return (
    <section id="experience" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="mb-14"
        >
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-500 dark:text-cyan-400 mb-3">
            Journey
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Experience &amp; Education.
          </h2>
        </motion.div>

        <div className="relative border-l border-violet-500/30 pl-7 sm:pl-10 space-y-10">
          {/* Dynamic Experience / Companies from MongoDB */}
          {visibleExp.map((exp, idx) => (
              <motion.div
                key={exp.id || exp.company + idx}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative glass-card rounded-3xl p-7"
              >
                <span className="absolute -left-[2.3rem] sm:-left-[3.05rem] top-8 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 ring-4 ring-[var(--bg-main)]" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500 dark:text-cyan-300">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">{exp.company}</h3>
                      {exp.jobTitle && (
                        <p className="text-xs font-medium text-[var(--text-primary)]">{exp.jobTitle}</p>
                      )}
                      {exp.companyUrl && (
                        <a
                          href={exp.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono-tech text-cyan-500 hover:underline"
                        >
                          {exp.companyUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-500 dark:text-emerald-300">
                    {exp.status || "Currently Working"}
                  </span>
                </div>
                {exp.employmentDates && (
                  <p className="mt-3 text-xs font-mono-tech text-[var(--text-secondary)]">
                    {exp.employmentDates}
                  </p>
                )}
              </motion.div>
            ))}

          {/* Dynamic Education from MongoDB */}
          {visibleEdu.map((edu, idx) => (
              <motion.div
                key={edu.id || edu.institution + idx}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative glass-card rounded-3xl p-7"
              >
                <span className="absolute -left-[2.3rem] sm:-left-[3.05rem] top-8 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 ring-4 ring-[var(--bg-main)]" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500 dark:text-violet-300">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">{edu.institution}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-500 dark:text-violet-300">
                    {edu.currentlyStudying ? "Currently Studying" : edu.academicDates || "Completed"}
                  </span>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({
  onSelectService,
}: {
  onSelectService: (serviceTitle: string) => void;
}) {
  const { services, sectionVisibility } = usePortfolioData();
  if (sectionVisibility.services === false || services.length === 0) return null;

  return (
    <section id="services" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-2xl mb-12"
        >
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 dark:text-violet-400 mb-3">
            Services
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Let&apos;s Build Something Extraordinary.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.icon || "Cpu"] || Cpu;
            return (
              <motion.div
                key={service.id || service.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                className="flex flex-col justify-between rounded-3xl glass-card p-6 transition hover:-translate-y-1 hover:border-violet-500/40"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500 dark:text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {service.description}
                  </p>
                </div>
                <Link
                  href={`/service-inquiry?service=${encodeURIComponent(service.title)}`}
                  onClick={() => onSelectService(service.title)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
                >
                  Request This Service
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ selectedService }: { selectedService: string }) {
  const { profile } = usePortfolioData();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    service: selectedService,
    budget: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  React.useEffect(() => {
    if (selectedService) {
      setForm((prev) => ({ ...prev, service: selectedService }));
    }
  }, [selectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/contact-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          subject: form.subject,
          category: form.service || "General Inquiry",
          message: form.message,
          preferredContact: "Email",
          consentToContact: true,
          honeypot: form.website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Submission failed." });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "Thank you! Your message has been sent.",
        });
        setForm({
          fullName: "",
          email: "",
          phone: "",
          service: "",
          budget: "",
          subject: "",
          message: "",
          website: "",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/75 px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-violet-500 focus:outline-none";

  return (
    <section id="contact" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-500 dark:text-cyan-400">
              Contact
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Have an Idea?
              <br />
              <span className="text-gradient">Let&apos;s Make It Real.</span>
            </h2>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              Whether it&apos;s a website, application, business opportunity, or
              creative collaboration, I&apos;d love to hear from you.
            </p>

            <div className="rounded-3xl glass-card p-6 space-y-4">
              <a
                href={`tel:${profile.phoneIntl}`}
                className="flex items-center gap-3 text-sm font-medium text-[var(--text-primary)] hover:text-cyan-400 transition group"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20 transition">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="font-mono-tech">{profile.phoneDisplay}</span>
              </a>

              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3 text-sm font-medium text-[var(--text-primary)] hover:text-cyan-400 transition group min-w-0"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20 transition">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="break-all">{profile.email}</span>
              </a>

              <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <span>{profile.location}</span>
              </div>
            </div>

            <Link
              href="/resume-builder"
              className="inline-flex items-center gap-2 rounded-2xl border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-600 dark:text-violet-300 transition hover:bg-violet-500/20"
            >
              <Sparkles className="h-4 w-4" />
              Try Simant AI Career Studio
            </Link>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 space-y-4"
          >
            {/* Hidden honeypot */}
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fullName" className="block text-xs font-medium mb-1.5">
                  Full Name *
                </label>
                <input
                  id="fullName"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Your full name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-xs font-medium mb-1.5">
                  Email *
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="block text-xs font-medium mb-1.5">
                  Phone (Optional)
                </label>
                <input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+977 ..."
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="service" className="block text-xs font-medium mb-1.5">
                  Service Required
                </label>
                <select
                  id="service"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Select a service</option>
                  {SERVICES_LIST.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="subject" className="block text-xs font-medium mb-1.5">
                  Subject *
                </label>
                <input
                  id="subject"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Project or opportunity subject"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="budget" className="block text-xs font-medium mb-1.5">
                  Budget Range (Optional)
                </label>
                <input
                  id="budget"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  placeholder="Flexible / To be discussed"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-xs font-medium mb-1.5">
                Message *
              </label>
              <textarea
                id="message"
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell me about your project, goals, or collaboration idea..."
                className={inputClass}
              />
            </div>

            {feedback && (
              <div
                className={
                  feedback.type === "success"
                    ? "flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-300"
                    : "rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300"
                }
              >
                {feedback.type === "success" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Inquiry...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { profile } = usePortfolioData();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 pt-16 pb-10 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <SSMonogram className="h-10 w-10" />
              <div>
                <p className="font-display text-lg font-bold tracking-wider">
                  {profile.fullName}
                </p>
                <p className="text-xs font-mono-tech text-[var(--text-secondary)]">
                  {BRAND.primaryTagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm">
              {BRAND.secondaryTagline}
            </p>
            <div className="space-y-2 pt-1 text-sm">
              <a
                href={`tel:${profile.phoneIntl}`}
                className="flex items-center gap-2.5 text-[var(--text-primary)] hover:text-cyan-400 transition w-fit"
              >
                <Phone className="h-4 w-4 text-violet-400 shrink-0" />
                <span className="font-mono-tech">{profile.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-2.5 text-[var(--text-primary)] hover:text-cyan-400 transition w-fit break-all"
              >
                <Mail className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>{profile.email}</span>
              </a>
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{profile.location}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-secondary)]">
              Collaboration
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/business-collaboration" className="hover:text-violet-400 transition">Business Hub</Link></li>
              <li><Link href="/business-collaboration#pitch-form" className="hover:text-violet-400 transition">Pitch Your Idea</Link></li>
              <li><Link href="/partnership" className="hover:text-violet-400 transition">Partnership</Link></li>
              <li><Link href="/service-inquiry" className="hover:text-violet-400 transition">Request a Service</Link></li>
              <li><Link href="/meeting-request" className="hover:text-violet-400 transition">Request a Meeting</Link></li>
              <li><Link href="/problem-solving" className="hover:text-violet-400 transition">Problem Solving Hub</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-secondary)]">
              AI Career Studio
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/resume-builder" className="hover:text-cyan-400 transition">AI Resume Builder</Link></li>
              <li><Link href="/resume-builder/templates" className="hover:text-cyan-400 transition">Resume Templates</Link></li>
              <li><Link href="/cover-letter" className="hover:text-cyan-400 transition">Cover Letter Generator</Link></li>
              <li><Link href="/resume-checker" className="hover:text-cyan-400 transition">Resume Quality Checker</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-mono-tech text-xs uppercase tracking-widest text-[var(--text-secondary)]">
              Legal
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy-policy" className="hover:text-violet-400 transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-violet-400 transition">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-8 text-xs text-[var(--text-secondary)]">
          <p>© {year} {BRAND.fullName}. All rights reserved.</p>
          <p className="font-mono-tech">Designed with Purpose. Built with Passion.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-violet-500/40 transition"
          >
            Back to Top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
