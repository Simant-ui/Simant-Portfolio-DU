import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { ResumeA4Preview } from "@/components/studio/resume-renderer";
import { SAMPLE_PREVIEW_RESUME, RESUME_TEMPLATES } from "@/lib/templates";
import { Footer } from "@/components/portfolio/experience-services-contact";

export const metadata = {
  title: "Simant AI Career Studio — Free AI Resume & CV Builder",
  description:
    "Create a professional, personalized, job-ready resume in minutes with Simant AI Career Studio. Includes 12 templates, live A4 preview, Nepali & English support, and real PDF downloads.",
};

const FAQS = [
  {
    q: "Do I need to create an account to build or download my resume?",
    a: "No. You can create, edit, preview, and download your resume or CV without registration. Your draft is automatically saved locally in your browser. Registration is optional if you want cloud storage.",
  },
  {
    q: "Does the AI invent experience or qualifications?",
    a: "Never. Our AI writing engine is strictly instructed to use only facts you provide. Suggested skills always require your confirmation before being added.",
  },
  {
    q: "Are Nepali (Devanagari) resumes supported?",
    a: "Yes. Both the wizard and live A4 preview support English and Nepali with Noto Sans Devanagari typography. Use Print / Save as PDF for exact Devanagari shaping.",
  },
  {
    q: "Are templates guaranteed to pass employer ATS software?",
    a: "No tool can guarantee employer ATS outcomes. Our ATS-Friendly templates follow clean single-column structure, standard headings, and selectable text for strong readability.",
  },
];

export default function ResumeBuilderLandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioHeader />

      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6">
        <div className="pointer-events-none absolute inset-0 aurora-glow" />
        <div className="relative z-10 mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Your Career. Professionally Crafted by AI.
            </span>

            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
              Your Next Opportunity{" "}
              <span className="text-gradient">Starts Here.</span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed">
              Create a professional, personalized, job-ready resume in minutes
              with the power of AI. No mandatory sign-up required.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/resume-builder/create"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95"
              >
                Create My Resume — Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/resume-builder/templates"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3.5 text-sm font-semibold hover:border-violet-500/40 transition"
              >
                Explore Templates
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-500" />
                No watermark PDFs
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-500" />
                12 distinct templates
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-500" />
                English &amp; Nepali
              </div>
            </div>
          </div>

          {/* Interactive preview with floating badges */}
          <div className="lg:col-span-6 relative flex justify-center">
            <div className="relative w-full max-w-[440px]">
              <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-2xl bg-white origin-top scale-[0.55] sm:scale-[0.58] -mb-[48%]">
                <ResumeA4Preview data={SAMPLE_PREVIEW_RESUME} compact />
              </div>

              <div className="hidden sm:flex items-center gap-2 absolute -left-8 top-10 glass-surface rounded-xl px-3.5 py-2 text-xs font-medium">
                <Wand2 className="h-4 w-4 text-violet-400" />
                AI Writing Assistant
              </div>
              <div className="hidden sm:flex items-center gap-2 absolute -right-6 top-28 glass-surface rounded-xl px-3.5 py-2 text-xs font-medium">
                <Eye className="h-4 w-4 text-cyan-400" />
                Live A4 Preview
              </div>
              <div className="hidden sm:flex items-center gap-2 absolute -left-6 bottom-12 glass-surface rounded-xl px-3.5 py-2 text-xs font-medium">
                <Download className="h-4 w-4 text-emerald-400" />
                Instant PDF Download
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-4 sm:px-6 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-10">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {[
              { step: "01", title: "Enter Your Details", desc: "Use the 10-step wizard covering education, experience, skills, and projects." },
              { step: "02", title: "Refine with AI", desc: "Polish wording, tighten bullet points, or tailor to a job description using only your facts." },
              { step: "03", title: "Pick a Template", desc: "Switch between 12 distinct templates without losing any content." },
              { step: "04", title: "Download PDF", desc: "Export a clean, selectable A4 PDF ready for real applications." },
            ].map((item) => (
              <div key={item.step} className="glass-card rounded-3xl p-6">
                <span className="font-mono-tech text-xs text-violet-500">{item.step}</span>
                <h3 className="mt-2 font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Preview Grid */}
      <section className="py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                12 Premium Templates
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Built for students, freshers, software engineers, designers, and executives.
              </p>
            </div>
            <Link
              href="/resume-builder/templates"
              className="text-sm font-semibold text-violet-500 hover:underline"
            >
              View All Templates →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RESUME_TEMPLATES.slice(0, 4).map((tpl) => (
              <Link
                key={tpl.id}
                href={`/resume-builder/editor?template=${tpl.id}`}
                className="glass-card rounded-2xl p-5 transition hover:border-violet-500/40"
              >
                <div
                  className="h-2 w-12 rounded-full mb-4"
                  style={{ backgroundColor: tpl.defaultAccent }}
                />
                <h3 className="font-display text-base font-bold">{tpl.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{tpl.description}</p>
                <span className="mt-3 inline-block rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] font-mono-tech text-[var(--text-secondary)]">
                  {tpl.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Studio Tools */}
      <section className="py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link href="/cover-letter" className="glass-card rounded-3xl p-7 hover:border-cyan-500/40 transition">
            <FileText className="h-6 w-6 text-cyan-400 mb-3" />
            <h3 className="font-display text-xl font-bold">AI Cover Letter Generator</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Create personalized, editable cover letters matched to any target role.
            </p>
          </Link>
          <Link href="/resume-checker" className="glass-card rounded-3xl p-7 hover:border-violet-500/40 transition">
            <ShieldCheck className="h-6 w-6 text-violet-400 mb-3" />
            <h3 className="font-display text-xl font-bold">Resume Quality Checker</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Review missing sections, action verbs, readability, and job keyword alignment.
            </p>
          </Link>
          <div className="glass-card rounded-3xl p-7">
            <GraduationCap className="h-6 w-6 text-emerald-400 mb-3" />
            <h3 className="font-display text-xl font-bold">Student &amp; Fresher Friendly</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Includes a dedicated &ldquo;I Have No Work Experience&rdquo; mode spotlighting education and projects.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy & FAQ */}
      <section className="py-20 px-4 sm:px-6 border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-4xl space-y-10">
          <div className="glass-card rounded-3xl p-7 flex items-start gap-4">
            <Lock className="h-6 w-6 text-violet-400 shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-xl font-bold">Privacy &amp; Data Protection</h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                Guest drafts stay strictly inside your browser&apos;s local storage.
                AI features require explicit consent before sending text to our
                server-side OpenAI integration, and we never permanently store
                guest resume data without an account.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Frequently Asked Questions
            </h2>
            {FAQS.map((item) => (
              <div key={item.q} className="glass-card rounded-2xl p-5">
                <h3 className="font-display text-base font-bold">{item.q}</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
