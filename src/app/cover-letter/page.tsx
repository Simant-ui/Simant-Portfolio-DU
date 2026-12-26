"use client";

import React, { useEffect, useState } from "react";
import { Download, Loader2, Printer, Sparkles } from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { loadCoverLetterDraft, saveCoverLetterDraft } from "@/lib/resume-storage";
import { CoverLetterData } from "@/types/resume";
import { sanitizeFilename } from "@/lib/utils";

export default function CoverLetterPage() {
  const [letter, setLetter] = useState<CoverLetterData | null>(null);
  const [consent, setConsent] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setLetter(loadCoverLetterDraft());
  }, []);

  useEffect(() => {
    if (letter) saveCoverLetterDraft(letter);
  }, [letter]);

  if (!letter) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)]">
        <StudioHeader />
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none";

  const handleGenerate = async () => {
    setGenerating(true);
    setStatus(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cover-letter",
          language: letter.language,
          tone: letter.tone,
          jobDescription: letter.jobDescription,
          context: {
            applicantName: letter.applicantName,
            targetCompany: letter.targetCompany,
            targetPosition: letter.targetPosition,
            relevantSkills: letter.relevantSkills,
            relevantExperience: letter.relevantExperience,
          },
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus(json.error || "AI service unavailable. You can draft manually below.");
      } else if (json.result) {
        setLetter({ ...letter, content: json.result });
        setStatus("Cover letter drafted from your verified details.");
      }
    } catch {
      setStatus("Could not reach AI service. Draft manually below.");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const res = await fetch("/api/pdf/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "cover-letter", data: letter }),
      });
      if (!res.ok) {
        alert("Direct PDF failed. Use Print / Save as PDF instead.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${sanitizeFilename(letter.applicantName || "Applicant")}_CoverLetter.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="no-print lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <h1 className="font-display text-2xl font-bold">AI Cover Letter Generator</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input className={inputCls} placeholder="Your Full Name" value={letter.applicantName} onChange={(e) => setLetter({ ...letter, applicantName: e.target.value })} />
            <input className={inputCls} placeholder="Your Email" value={letter.applicantEmail} onChange={(e) => setLetter({ ...letter, applicantEmail: e.target.value })} />
            <input className={inputCls} placeholder="Target Company" value={letter.targetCompany} onChange={(e) => setLetter({ ...letter, targetCompany: e.target.value })} />
            <input className={inputCls} placeholder="Target Position" value={letter.targetPosition} onChange={(e) => setLetter({ ...letter, targetPosition: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select className={inputCls} value={letter.tone} onChange={(e) => setLetter({ ...letter, tone: e.target.value as CoverLetterData["tone"] })}>
              <option value="professional">Professional</option>
              <option value="confident">Confident</option>
              <option value="warm">Warm</option>
              <option value="concise">Concise</option>
            </select>
            <select className={inputCls} value={letter.language} onChange={(e) => setLetter({ ...letter, language: e.target.value as "en" | "ne" })}>
              <option value="en">English</option>
              <option value="ne">Nepali</option>
            </select>
          </div>
          <textarea rows={2} className={inputCls} placeholder="Relevant Skills" value={letter.relevantSkills} onChange={(e) => setLetter({ ...letter, relevantSkills: e.target.value })} />
          <textarea rows={2} className={inputCls} placeholder="Relevant Experience (only real facts)" value={letter.relevantExperience} onChange={(e) => setLetter({ ...letter, relevantExperience: e.target.value })} />
          <textarea rows={3} className={inputCls} placeholder="Job Description (optional)" value={letter.jobDescription} onChange={(e) => setLetter({ ...letter, jobDescription: e.target.value })} />

          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I consent to AI processing of the text above.
          </label>

          <button
            type="button"
            disabled={!consent || generating}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate Cover Letter
          </button>

          {status && <p className="text-xs text-[var(--text-secondary)]">{status}</p>}

          <textarea
            rows={8}
            className={inputCls}
            placeholder="Edit your cover letter content directly here..."
            value={letter.content}
            onChange={(e) => setLetter({ ...letter, content: e.target.value })}
          />
        </div>

        {/* Live A4 Cover Letter Preview */}
        <div className="lg:col-span-7 flex flex-col items-center gap-4">
          <div className="no-print flex items-center gap-2 self-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-semibold text-white"
            >
              {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Download PDF
            </button>
          </div>

          <div className="print-only-root a4-page shadow-xl rounded-sm p-12 text-slate-900 space-y-6">
            <header className="border-b-2 pb-4" style={{ borderColor: letter.accentColor }}>
              <h2 className="text-2xl font-bold">{letter.applicantName || "Your Name"}</h2>
              <p className="text-xs text-slate-500 mt-1">
                {[letter.applicantEmail, letter.applicantPhone, letter.applicantLocation]
                  .filter(Boolean)
                  .join("  |  ")}
              </p>
            </header>
            <p className="text-sm font-semibold" style={{ color: letter.accentColor }}>
              Application for {letter.targetPosition || "Position"} — {letter.targetCompany || "Company"}
            </p>
            <div className="text-[13px] leading-relaxed whitespace-pre-line text-slate-700 min-h-[400px]">
              {letter.content ||
                "Start filling in your details on the left and click Generate Cover Letter, or type directly to see your formatted A4 preview here."}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
