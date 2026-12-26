"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { loadResumeDraft } from "@/lib/resume-storage";
import { ResumeData } from "@/types/resume";

export default function ResumeCheckerPage() {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [jobDesc, setJobDesc] = useState("");

  useEffect(() => {
    const draft = loadResumeDraft();
    setResume(draft);
    setJobDesc(draft.preferences.targetJobDescription || "");
  }, []);

  const analysis = useMemo(() => {
    if (!resume) return null;
    const checks: { label: string; ok: boolean; tip: string; weight: number }[] = [
      {
        label: "Full Name & Professional Title",
        ok: Boolean(resume.personal.fullName.trim() && resume.personal.professionalTitle.trim()),
        tip: "Add both your full name and target professional title.",
        weight: 12,
      },
      {
        label: "Contact Information (Email & Phone)",
        ok: Boolean(resume.personal.email.trim() && resume.personal.phone.trim()),
        tip: "Include a reachable email address and phone number.",
        weight: 14,
      },
      {
        label: "Professional Summary",
        ok: resume.summary.trim().length >= 40,
        tip: "Write a focused 2–3 sentence summary highlighting your real strengths.",
        weight: 14,
      },
      {
        label: "Education Section",
        ok: resume.education.length > 0,
        tip: "Include at least one confirmed education entry.",
        weight: 15,
      },
      {
        label: "Experience or Fresher Mode",
        ok: resume.noExperience || resume.experience.length > 0,
        tip: "Add work experience or enable 'I Have No Work Experience' in the wizard.",
        weight: 15,
      },
      {
        label: "Skills Listed",
        ok:
          resume.skills.technical.length +
            resume.skills.professional.length +
            resume.skills.soft.length +
            resume.skills.tools.length >=
          3,
        tip: "List at least 3 verified technical, professional, or soft skills.",
        weight: 15,
      },
      {
        label: "Projects or Additional Proof",
        ok: resume.projects.length > 0 || resume.additional.length > 0,
        tip: "Add real projects, certifications, or training to stand out.",
        weight: 15,
      },
    ];

    const score = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);

    // Keyword relevance if job description entered
    let missingKeywords: string[] = [];
    if (jobDesc.trim().length > 20) {
      const corpus = JSON.stringify(resume).toLowerCase();
      const words = Array.from(
        new Set(
          jobDesc
            .toLowerCase()
            .replace(/[^a-z0-9\s+#.-]/g, " ")
            .split(/\s+/)
            .filter((w) => w.length >= 5)
        )
      ).slice(0, 18);
      missingKeywords = words.filter((w) => !corpus.includes(w)).slice(0, 10);
    }

    return { score, checks, missingKeywords };
  }, [resume, jobDesc]);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioHeader />
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-8">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 mb-2">
            Resume Diagnostics
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Resume Quality Checker
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Analyzes your current draft automatically. Note: the score below is an{" "}
            <strong>estimated quality score</strong>, not an official employer ATS result.
          </p>
        </div>

        {analysis && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 glass-card rounded-3xl p-7 text-center flex flex-col items-center justify-center">
              <ShieldCheck className="h-8 w-8 text-violet-400 mb-3" />
              <p className="text-xs font-mono-tech uppercase tracking-wider text-[var(--text-secondary)]">
                Estimated Quality Score
              </p>
              <p className="mt-2 font-display text-6xl font-bold text-gradient">
                {analysis.score}%
              </p>
              <Link
                href="/resume-builder/editor"
                className="mt-6 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-semibold text-white"
              >
                Improve in Editor
              </Link>
            </div>

            <div className="lg:col-span-8 glass-card rounded-3xl p-7 space-y-3">
              <h2 className="font-display text-xl font-bold mb-2">Section Checklist</h2>
              {analysis.checks.map((check) => (
                <div
                  key={check.label}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5"
                >
                  {check.ok ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-semibold">{check.label}</p>
                    {!check.ok && (
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {check.tip}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <section className="glass-card rounded-3xl p-7 space-y-4">
          <h2 className="font-display text-xl font-bold">Job Description Keyword Check</h2>
          <textarea
            rows={4}
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            placeholder="Paste a target job description to compare terms against your resume draft..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5 text-sm focus:border-violet-500 focus:outline-none"
          />
          {analysis && analysis.missingKeywords.length > 0 && (
            <div>
              <p className="text-xs text-[var(--text-secondary)] mb-2">
                Terms present in the job description that are not currently in your resume (only add if genuinely applicable to you):
              </p>
              <div className="flex flex-wrap gap-2">
                {analysis.missingKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-600 dark:text-amber-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
