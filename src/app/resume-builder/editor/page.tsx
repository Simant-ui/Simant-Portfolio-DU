"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Palette,
  Plus,
  Printer,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { ResumeA4Preview } from "@/components/studio/resume-renderer";
import { loadResumeDraft, saveResumeDraft } from "@/lib/resume-storage";
import { EMPTY_RESUME, hasSampleContent, RESUME_TEMPLATES } from "@/lib/templates";
import { ResumeData, ResumeSectionKey, TemplateId } from "@/types/resume";
import { cn, generateId, sanitizeFilename } from "@/lib/utils";

type EditorTab = "personal" | "summary" | "experience" | "education" | "skills" | "projects" | "additional";
type MobileTab = "edit" | "preview" | "design" | "ai";

const ACCENT_PRESETS = ["#7C3AED", "#0891B2", "#0F172A", "#2563EB", "#059669", "#BE185D", "#4F46E5"];

export default function ResumeEditorPage() {
  const [data, setData] = useState<ResumeData | null>(null);
  const [history, setHistory] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);
  const [activeSection, setActiveSection] = useState<EditorTab>("personal");
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [zoom, setZoom] = useState(0.72);
  const [saveState, setSaveState] = useState("Saved locally");
  const [downloading, setDownloading] = useState(false);

  // AI panel state
  const [aiAction, setAiAction] = useState<"summary" | "grammar" | "shorten" | "expand" | "translate" | "suggest-skills">("summary");
  const [aiTone, setAiTone] = useState<"professional" | "confident" | "warm" | "concise">("professional");
  const [aiInput, setAiInput] = useState("");
  const [aiConsent, setAiConsent] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{ text: string; suggestedSkills?: string[]; error?: string } | null>(null);

  // AI Template Designer state
  const [tplPrompt, setTplPrompt] = useState("");
  const [tplLoading, setTplLoading] = useState(false);
  const [tplMessage, setTplMessage] = useState<string | null>(null);

  // Skills quick-add
  const [skillText, setSkillText] = useState("");

  useEffect(() => {
    const initial = loadResumeDraft();
    const params = new URLSearchParams(window.location.search);
    const tpl = params.get("template") as TemplateId | null;
    if (tpl && RESUME_TEMPLATES.some((t) => t.id === tpl)) {
      const meta = RESUME_TEMPLATES.find((t) => t.id === tpl)!;
      initial.design = { ...initial.design, templateId: tpl, accentColor: meta.defaultAccent };
      saveResumeDraft(initial);
    }
    setData(initial);
  }, []);

  const updateData = (updater: (prev: ResumeData) => ResumeData) => {
    setData((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      setHistory((h) => [...h.slice(-24), prev]);
      setFuture([]);
      saveResumeDraft(next);
      setSaveState("Saved locally");
      return next;
    });
  };

  const undo = () => {
    if (history.length === 0 || !data) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [data, ...f]);
    setData(prev);
    saveResumeDraft(prev);
  };

  const redo = () => {
    if (future.length === 0 || !data) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, data]);
    setData(next);
    saveResumeDraft(next);
  };

  const handleDownloadPdf = async () => {
    if (!data) return;
    if (
      hasSampleContent(data) &&
      !confirm(
        "This resume still contains sample placeholder content (e.g., Alex Morgan / Sample Company). Download anyway?"
      )
    ) {
      return;
    }
    setDownloading(true);
    try {
      const res = await fetch("/api/pdf/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "resume", data }),
      });
      if (!res.ok) {
        alert("Direct PDF export failed. Use the Print / Save as PDF button for exact layout.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const suffix = data.documentType === "detailed-cv" ? "CV" : "Resume";
      a.download = `${sanitizeFilename(data.personal.fullName || "Simant_Builder")}_${suffix}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert("Network error while exporting PDF. Try Print / Save as PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const runAiTemplateDesigner = async () => {
    if (!data || !tplPrompt.trim()) return;
    setTplLoading(true);
    setTplMessage(null);
    try {
      const res = await fetch("/api/ai/template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: tplPrompt.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.design) {
        setTplMessage(json.error || "Could not generate template design.");
        return;
      }
      const d = json.design;
      updateData((p) => ({
        ...p,
        design: {
          ...p.design,
          templateId: d.templateId,
          accentColor: d.accentColor,
          fontFamily: d.fontFamily,
          fontSize: d.fontSize,
          lineSpacing: d.lineSpacing,
          pageMargin: d.pageMargin,
          showPhoto: d.showPhoto,
        },
      }));
      setTplMessage(d.rationale || "AI template design applied! Your content was preserved.");
    } catch {
      setTplMessage("Network error while contacting AI Template Designer.");
    } finally {
      setTplLoading(false);
    }
  };

  const clearSampleData = () => {
    if (!data) return;
    if (!confirm("Clear sample placeholder text so you can enter your own details?")) return;
    updateData((p) => ({
      ...EMPTY_RESUME,
      id: p.id,
      documentName: "My Resume",
      design: p.design,
    }));
  };

  const runAiAssistant = async () => {
    if (!data) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: aiAction,
          language: data.preferences.language,
          tone: aiTone,
          text: aiInput || data.summary,
          jobDescription: data.preferences.targetJobDescription,
          context: {
            fullName: data.personal.fullName,
            title: data.personal.professionalTitle,
            skills: data.skills,
            experience: data.experience,
          },
          consent: aiConsent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiResult({ text: "", error: json.error || "AI service unavailable." });
      } else {
        setAiResult({
          text: json.result || "",
          suggestedSkills: json.suggestedSkills || [],
        });
      }
    } catch {
      setAiResult({ text: "", error: "Unable to reach AI endpoint." });
    } finally {
      setAiLoading(false);
    }
  };

  const moveSection = (key: ResumeSectionKey, dir: -1 | 1) => {
    updateData((prev) => {
      const arr = [...prev.design.sectionOrder];
      const idx = arr.indexOf(key);
      const target = idx + dir;
      if (idx === -1 || target < 0 || target >= arr.length) return prev;
      [arr[idx], arr[target]] = [arr[target], arr[idx]];
      return { ...prev, design: { ...prev.design, sectionOrder: arr } };
    });
  };

  const toggleSectionVisibility = (key: ResumeSectionKey) => {
    updateData((prev) => {
      const set = new Set(prev.design.hiddenSections || []);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      return { ...prev, design: { ...prev.design, hiddenSections: Array.from(set) } };
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateData((prev) => ({
        ...prev,
        personal: { ...prev.personal, photoDataUrl: String(reader.result) },
        design: { ...prev.design, showPhoto: true },
      }));
    };
    reader.readAsDataURL(file);
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)]">
        <StudioHeader />
        <div className="py-24 text-center text-sm text-[var(--text-secondary)]">
          Loading editor...
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none";

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col">
      <StudioHeader />

      {/* Top Editor Toolbar */}
      <div className="no-print border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 px-4 py-2.5">
        <div className="mx-auto max-w-[1600px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <input
              aria-label="Document Name"
              value={data.documentName}
              onChange={(e) => updateData((p) => ({ ...p, documentName: e.target.value }))}
              className="rounded-lg border border-transparent bg-transparent hover:border-[var(--border-subtle)] focus:border-violet-500 px-2 py-1 font-display text-sm font-bold focus:outline-none w-48 sm:w-60"
            />
            <span className="hidden sm:inline text-[11px] font-mono-tech text-[var(--text-secondary)]">
              {saveState}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={undo}
              disabled={history.length === 0}
              aria-label="Undo"
              className="rounded-lg border border-[var(--border-subtle)] p-2 disabled:opacity-35 hover:border-violet-500/40"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              aria-label="Redo"
              className="rounded-lg border border-[var(--border-subtle)] p-2 disabled:opacity-35 hover:border-violet-500/40"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-cyan-500/40"
              title="Best for exact layout & Nepali Devanagari text shaping"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Sample Content Notice Banner */}
      {hasSampleContent(data) && (
        <div className="no-print border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs">
          <div className="mx-auto max-w-[1600px] flex flex-wrap items-center justify-between gap-2 text-amber-700 dark:text-amber-300">
            <span>
              <strong>Sample Content Loaded:</strong> Edit fields on the left to replace placeholder details with your own verified information.
            </span>
            <button
              type="button"
              onClick={clearSampleData}
              className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold hover:bg-amber-500/25"
            >
              Clear Sample Data
            </button>
          </div>
        </div>
      )}

      {/* Mobile Tabs */}
      <div className="no-print lg:hidden flex border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        {(["edit", "preview", "design", "ai"] as MobileTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setMobileTab(tab)}
            className={cn(
              "flex-1 py-2.5 text-xs font-semibold capitalize border-b-2 transition",
              mobileTab === tab
                ? "border-violet-500 text-violet-500"
                : "border-transparent text-[var(--text-secondary)]"
            )}
          >
            {tab === "ai" ? "AI Assistant" : tab}
          </button>
        ))}
      </div>

      {/* Main 3-Panel Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-[1600px] w-full mx-auto">
        {/* LEFT PANEL: Content Editor */}
        <aside
          className={cn(
            "no-print lg:col-span-3 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-120px)]",
            mobileTab !== "edit" && "hidden lg:block"
          )}
        >
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["personal", "Personal"],
                ["summary", "Summary"],
                ["experience", "Experience"],
                ["education", "Education"],
                ["skills", "Skills"],
                ["projects", "Projects"],
                ["additional", "Extras"],
              ] as [EditorTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-medium transition",
                  activeSection === id
                    ? "bg-violet-600 text-white"
                    : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {activeSection === "personal" && (
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-bold">Personal Information</h2>
              {(
                [
                  ["fullName", "Full Name"],
                  ["professionalTitle", "Professional Title"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                  ["city", "City"],
                  ["country", "Country"],
                  ["linkedin", "LinkedIn URL"],
                  ["github", "GitHub URL"],
                  ["portfolio", "Portfolio Website"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-[11px] text-[var(--text-secondary)] mb-1">{label}</label>
                  <input
                    className={inputCls}
                    value={data.personal[field] || ""}
                    onChange={(e) =>
                      updateData((p) => ({
                        ...p,
                        personal: { ...p.personal, [field]: e.target.value },
                      }))
                    }
                  />
                </div>
              ))}
              <div className="pt-2">
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  Optional Profile Photo (max 2 MB)
                </label>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-[11px]" />
                {data.personal.photoDataUrl && (
                  <label className="mt-2 flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={data.design.showPhoto}
                      onChange={(e) =>
                        updateData((p) => ({ ...p, design: { ...p.design, showPhoto: e.target.checked } }))
                      }
                    />
                    Show photo on resume
                  </label>
                )}
              </div>
            </div>
          )}

          {activeSection === "summary" && (
            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-bold">Professional Summary</h2>
              <textarea
                rows={7}
                className={inputCls}
                value={data.summary}
                onChange={(e) => updateData((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Write a concise summary using only verified facts..."
              />
            </div>
          )}

          {activeSection === "experience" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Work Experience</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      noExperience: false,
                      experience: [
                        ...p.experience,
                        {
                          id: generateId("exp"),
                          companyName: "",
                          jobTitle: "",
                          employmentType: "Full-time",
                          location: "Nepal",
                          startDate: "",
                          endDate: "",
                          currentlyWorking: false,
                          responsibilities: "",
                          achievements: "",
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.experience.map((exp, idx) => (
                <div key={exp.id} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[10px] font-mono-tech text-violet-400">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((p) => ({ ...p, experience: p.experience.filter((x) => x.id !== exp.id) }))
                      }
                      className="text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Job Title"
                    value={exp.jobTitle}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, jobTitle: e.target.value };
                      updateData((p) => ({ ...p, experience: next }));
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Company Name"
                    value={exp.companyName}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, companyName: e.target.value };
                      updateData((p) => ({ ...p, experience: next }));
                    }}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      className={inputCls}
                      placeholder="Start"
                      value={exp.startDate}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, startDate: e.target.value };
                        updateData((p) => ({ ...p, experience: next }));
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="End / Present"
                      value={exp.endDate}
                      onChange={(e) => {
                        const next = [...data.experience];
                        next[idx] = { ...exp, endDate: e.target.value };
                        updateData((p) => ({ ...p, experience: next }));
                      }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    className={inputCls}
                    placeholder="Responsibilities (one per line)"
                    value={exp.responsibilities}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, responsibilities: e.target.value };
                      updateData((p) => ({ ...p, experience: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeSection === "education" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Education</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      education: [
                        ...p.education,
                        {
                          id: generateId("edu"),
                          institution: "",
                          degree: "",
                          fieldOfStudy: "",
                          startDate: "",
                          endDate: "",
                          currentlyStudying: false,
                          grade: "",
                          achievements: "",
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.education.map((edu, idx) => (
                <div key={edu.id} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[10px] font-mono-tech text-cyan-400">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((p) => ({ ...p, education: p.education.filter((x) => x.id !== edu.id) }))
                      }
                      className="text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Institution"
                    value={edu.institution}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      updateData((p) => ({ ...p, education: next }));
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Degree & Field"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      updateData((p) => ({ ...p, education: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeSection === "skills" && (
            <div className="space-y-3">
              <h2 className="font-display text-sm font-bold">Skills</h2>
              <div className="flex gap-1.5">
                <input
                  className={inputCls}
                  placeholder="Add technical skill..."
                  value={skillText}
                  onChange={(e) => setSkillText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && skillText.trim()) {
                      e.preventDefault();
                      updateData((p) => ({
                        ...p,
                        skills: {
                          ...p.skills,
                          technical: Array.from(new Set([...p.skills.technical, skillText.trim()])),
                        },
                      }));
                      setSkillText("");
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!skillText.trim()) return;
                    updateData((p) => ({
                      ...p,
                      skills: {
                        ...p.skills,
                        technical: Array.from(new Set([...p.skills.technical, skillText.trim()])),
                      },
                    }));
                    setSkillText("");
                  }}
                  className="rounded-lg bg-violet-600 px-3 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {data.skills.technical.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 border border-violet-500/25 px-2.5 py-0.5 text-[11px]"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() =>
                        updateData((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            technical: p.skills.technical.filter((x) => x !== s),
                          },
                        }))
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeSection === "projects" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Projects</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      projects: [
                        ...p.projects,
                        { id: generateId("proj"), title: "", role: "", link: "", description: "", highlights: "" },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.projects.map((proj, idx) => (
                <div key={proj.id} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[10px] font-mono-tech text-violet-400">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((p) => ({ ...p, projects: p.projects.filter((x) => x.id !== proj.id) }))
                      }
                      className="text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Title"
                    value={proj.title}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, title: e.target.value };
                      updateData((p) => ({ ...p, projects: next }));
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="URL"
                    value={proj.link}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, link: e.target.value };
                      updateData((p) => ({ ...p, projects: next }));
                    }}
                  />
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Description"
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, description: e.target.value };
                      updateData((p) => ({ ...p, projects: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {activeSection === "additional" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Certifications &amp; Extras</h2>
                <button
                  type="button"
                  onClick={() =>
                    updateData((p) => ({
                      ...p,
                      additional: [
                        ...p.additional,
                        { id: generateId("add"), kind: "certification", title: "", subtitle: "", date: "", description: "" },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
              {data.additional.map((item, idx) => (
                <div key={item.id} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-2">
                  <div className="flex justify-between">
                    <select
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] px-1.5 py-0.5 text-[10px]"
                      value={item.kind}
                      onChange={(e) => {
                        const next = [...data.additional];
                        next[idx] = { ...item, kind: e.target.value as typeof item.kind };
                        updateData((p) => ({ ...p, additional: next }));
                      }}
                    >
                      <option value="certification">Certification</option>
                      <option value="training">Training</option>
                      <option value="award">Award</option>
                      <option value="volunteer">Volunteer</option>
                      <option value="interest">Interest</option>
                      <option value="reference">Reference</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateData((p) => ({ ...p, additional: p.additional.filter((x) => x.id !== item.id) }))
                      }
                      className="text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...data.additional];
                      next[idx] = { ...item, title: e.target.value };
                      updateData((p) => ({ ...p, additional: next }));
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Organization / Date"
                    value={item.subtitle}
                    onChange={(e) => {
                      const next = [...data.additional];
                      next[idx] = { ...item, subtitle: e.target.value };
                      updateData((p) => ({ ...p, additional: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Section Order & Visibility */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
            <h3 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
              Section Order &amp; Visibility
            </h3>
            {data.design.sectionOrder.map((key, idx) => {
              const hidden = (data.design.hiddenSections || []).includes(key);
              return (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs"
                >
                  <span className={cn("capitalize", hidden && "line-through opacity-50")}>{key}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveSection(key, -1)} disabled={idx === 0} className="p-0.5 disabled:opacity-30">
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button type="button" onClick={() => moveSection(key, 1)} disabled={idx === data.design.sectionOrder.length - 1} className="p-0.5 disabled:opacity-30">
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button type="button" onClick={() => toggleSectionVisibility(key)} className="p-0.5">
                      {hidden ? <EyeOff className="h-3 w-3 text-slate-400" /> : <Eye className="h-3 w-3 text-cyan-400" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER PANEL: Live A4 Preview */}
        <main
          className={cn(
            "lg:col-span-6 bg-slate-200/80 dark:bg-[#090910] flex flex-col items-center py-6 px-4 overflow-auto max-h-[calc(100vh-120px)]",
            mobileTab !== "preview" && "hidden lg:flex"
          )}
        >
          <div className="no-print mb-4 flex items-center gap-2 rounded-full glass-surface px-3 py-1.5 text-xs">
            <button type="button" onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.1).toFixed(2))))} aria-label="Zoom out">
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono-tech w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))} aria-label="Zoom in">
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            className="print-only-root origin-top transition-transform duration-200"
            style={{ transform: `scale(${zoom})`, marginBottom: `-${(1 - zoom) * 297}mm` }}
          >
            <ResumeA4Preview data={data} />
          </div>
        </main>

        {/* RIGHT PANEL: Design & AI Assistant */}
        <aside
          className={cn(
            "no-print lg:col-span-3 border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-120px)]",
            mobileTab !== "design" && mobileTab !== "ai" && "hidden lg:block"
          )}
        >
          {/* Design Controls */}
          <div className={cn("space-y-4", mobileTab === "ai" && "hidden lg:block")}>
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-violet-500" />
              <h2 className="font-display text-sm font-bold">Template &amp; Style</h2>
            </div>

            <div>
              <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Template (15 available)</label>
              <select
                className={inputCls}
                value={data.design.templateId}
                onChange={(e) => {
                  const id = e.target.value as TemplateId;
                  const meta = RESUME_TEMPLATES.find((t) => t.id === id);
                  updateData((p) => ({
                    ...p,
                    design: { ...p.design, templateId: id, accentColor: meta?.defaultAccent || p.design.accentColor },
                  }));
                }}
              >
                {RESUME_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] text-[var(--text-secondary)] block mb-1.5">Accent Color</label>
              <div className="flex flex-wrap gap-2">
                {ACCENT_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Set color ${color}`}
                    onClick={() => updateData((p) => ({ ...p, design: { ...p.design, accentColor: color } }))}
                    className={cn(
                      "h-6 w-6 rounded-full border-2 transition",
                      data.design.accentColor === color ? "border-white scale-110 ring-2 ring-violet-500" : "border-transparent"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Font</label>
                <select
                  className={inputCls}
                  value={data.design.fontFamily}
                  onChange={(e) =>
                    updateData((p) => ({
                      ...p,
                      design: { ...p.design, fontFamily: e.target.value as ResumeData["design"]["fontFamily"] },
                    }))
                  }
                >
                  <option value="Inter">Inter</option>
                  <option value="Space Grotesk">Space Grotesk</option>
                  <option value="Georgia">Georgia (Serif)</option>
                  <option value="Noto Sans Devanagari">Noto Devanagari</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Size</label>
                <select
                  className={inputCls}
                  value={data.design.fontSize}
                  onChange={(e) =>
                    updateData((p) => ({
                      ...p,
                      design: { ...p.design, fontSize: e.target.value as ResumeData["design"]["fontSize"] },
                    }))
                  }
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="comfortable">Comfortable</option>
                </select>
              </div>
            </div>
          </div>

          {/* AI Template Designer */}
          <div className={cn("pt-4 border-t border-[var(--border-subtle)] space-y-2.5", mobileTab === "design" && "hidden lg:block")}>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h2 className="font-display text-sm font-bold">AI Template Designer</h2>
            </div>
            <textarea
              rows={2}
              className={inputCls}
              placeholder="e.g. Modern navy blue sidebar resume for an accountant..."
              value={tplPrompt}
              onChange={(e) => setTplPrompt(e.target.value)}
            />
            <button
              type="button"
              disabled={tplLoading || !tplPrompt.trim()}
              onClick={runAiTemplateDesigner}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 py-2 text-xs font-semibold text-violet-400 hover:bg-violet-500/20 disabled:opacity-50"
            >
              {tplLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Create Template with AI
            </button>
            {tplMessage && (
              <p className="text-[11px] text-[var(--text-secondary)]">{tplMessage}</p>
            )}
          </div>

          {/* AI Writing Assistant */}
          <div className={cn("pt-4 border-t border-[var(--border-subtle)] space-y-3", mobileTab === "design" && "hidden lg:block")}>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-sm font-bold">AI Writing Assistant</h2>
            </div>

            <select
              className={inputCls}
              value={aiAction}
              onChange={(e) => setAiAction(e.target.value as typeof aiAction)}
            >
              <option value="summary">Generate Professional Summary</option>
              <option value="grammar">Fix Grammar &amp; Clarity</option>
              <option value="shorten">Shorten Text</option>
              <option value="expand">Expand Professionally</option>
              <option value="translate">Translate EN / Nepali</option>
              <option value="suggest-skills">Suggest Skills to Confirm</option>
            </select>

            <select
              className={inputCls}
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value as typeof aiTone)}
            >
              <option value="professional">Tone: Professional</option>
              <option value="confident">Tone: Confident</option>
              <option value="warm">Tone: Warm</option>
              <option value="concise">Tone: Concise</option>
            </select>

            <textarea
              rows={3}
              className={inputCls}
              placeholder="Optional text to polish (defaults to your Summary)..."
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
            />

            <label className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
              <input type="checkbox" checked={aiConsent} onChange={(e) => setAiConsent(e.target.checked)} />
              Consent to send text to AI endpoint
            </label>

            <button
              type="button"
              disabled={!aiConsent || aiLoading}
              onClick={runAiAssistant}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-500 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Run AI Assistant
            </button>

            {aiResult && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3 text-xs space-y-2">
                {aiResult.error ? (
                  <p className="text-rose-400">{aiResult.error}</p>
                ) : (
                  <>
                    <p className="text-[var(--text-primary)] whitespace-pre-line">{aiResult.text}</p>
                    <button
                      type="button"
                      onClick={() => updateData((p) => ({ ...p, summary: aiResult.text }))}
                      className="rounded-lg bg-violet-600/20 px-2.5 py-1 text-[11px] font-semibold text-violet-400"
                    >
                      Apply to Summary
                    </button>
                    {aiResult.suggestedSkills && aiResult.suggestedSkills.length > 0 && (
                      <div className="pt-2 border-t border-[var(--border-subtle)]">
                        <p className="text-[10px] text-[var(--text-secondary)] mb-1">
                          Click to confirm &amp; add suggested skills:
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {aiResult.suggestedSkills.map((sk) => (
                            <button
                              key={sk}
                              type="button"
                              onClick={() =>
                                updateData((p) => ({
                                  ...p,
                                  skills: {
                                    ...p.skills,
                                    technical: Array.from(new Set([...p.skills.technical, sk])),
                                  },
                                }))
                              }
                              className="rounded-full border border-cyan-500/30 px-2 py-0.5 text-[10px] text-cyan-400 hover:bg-cyan-500/10"
                            >
                              + {sk}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
