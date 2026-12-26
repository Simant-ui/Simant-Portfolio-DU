"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { ResumeA4Preview } from "@/components/studio/resume-renderer";
import { RESUME_TEMPLATES, SAMPLE_PREVIEW_RESUME } from "@/lib/templates";
import { loadResumeDraft, saveResumeDraft } from "@/lib/resume-storage";
import { TemplateCategory, TemplateId } from "@/types/resume";
import { cn } from "@/lib/utils";

const CATEGORIES: ("All" | TemplateCategory)[] = [
  "All",
  "Professional",
  "Modern",
  "Minimal",
  "Creative",
  "Student",
  "Executive",
  "ATS-Friendly",
];

export default function TemplatesGalleryPage() {
  const router = useRouter();
  const [category, setCategory] = useState<"All" | TemplateCategory>("All");

  const filtered = useMemo(() => {
    if (category === "All") return RESUME_TEMPLATES;
    return RESUME_TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  const selectTemplate = (templateId: TemplateId, defaultAccent: string) => {
    const draft = loadResumeDraft();
    saveResumeDraft({
      ...draft,
      design: { ...draft.design, templateId, accentColor: defaultAccent },
    });
    router.push(`/resume-builder/editor?template=${templateId}`);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioHeader />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 mb-2">
              Template Library
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Choose Your Design.
            </h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl">
              15 genuinely distinct layouts. Switch freely anytime inside the
              editor without losing your content.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                  category === cat
                    ? "bg-violet-600 text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tpl) => {
            const previewData = {
              ...SAMPLE_PREVIEW_RESUME,
              design: {
                ...SAMPLE_PREVIEW_RESUME.design,
                templateId: tpl.id,
                accentColor: tpl.defaultAccent,
              },
            };

            return (
              <article
                key={tpl.id}
                className="group glass-card rounded-3xl p-4 flex flex-col justify-between transition hover:border-violet-500/40"
              >
                <div className="relative h-[300px] overflow-hidden rounded-2xl bg-slate-100 border border-[var(--border-subtle)] mb-4">
                  <div className="origin-top-left scale-[0.38] w-[210mm]">
                    <ResumeA4Preview data={previewData} compact />
                  </div>
                </div>

                <div className="space-y-3 px-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold">{tpl.name}</h2>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {tpl.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] font-mono-tech text-[var(--text-secondary)]">
                        {tpl.category}
                      </span>
                      {tpl.atsFriendly && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-500">
                          <CheckCircle2 className="h-3 w-3" />
                          ATS-Friendly
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => selectTemplate(tpl.id, tpl.defaultAccent)}
                      className="rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-95"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
