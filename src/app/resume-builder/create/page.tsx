"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { StudioHeader } from "@/components/studio/studio-header";
import { ResumeA4Preview } from "@/components/studio/resume-renderer";
import { loadResumeDraft, saveResumeDraft } from "@/lib/resume-storage";
import { RESUME_TEMPLATES } from "@/lib/templates";
import { DocumentType, ResumeData } from "@/types/resume";
import { cn, generateId } from "@/lib/utils";

const STEPS = [
  "Document Type",
  "Personal Info",
  "Preferences",
  "Education",
  "Experience",
  "Skills",
  "Additional",
  "AI Generate",
  "Template",
  "Review",
];

const DOC_TYPES: { id: DocumentType; label: string; desc: string }[] = [
  { id: "professional-resume", label: "Professional Resume", desc: "Balanced 1–2 page modern resume." },
  { id: "detailed-cv", label: "Detailed CV", desc: "Comprehensive academic or executive CV." },
  { id: "fresher-resume", label: "Fresher Resume", desc: "Ideal for recent graduates entering the workforce." },
  { id: "student-resume", label: "Student Resume", desc: "Spotlights coursework, skills, and projects." },
  { id: "internship-resume", label: "Internship Resume", desc: "Focused format for internship applications." },
  { id: "experienced-resume", label: "Experienced Professional", desc: "Prioritizes career history and responsibilities." },
  { id: "career-change-resume", label: "Career Change Resume", desc: "Emphasizes transferable skills and objectives." },
];

export default function CreateResumeWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ResumeData | null>(null);
  const [consent, setConsent] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [skillInput, setSkillInput] = useState("");
  const [skillBucket, setSkillBucket] = useState<"technical" | "professional" | "soft" | "tools">("technical");

  useEffect(() => {
    setData(loadResumeDraft());
  }, []);

  useEffect(() => {
    if (data) saveResumeDraft(data);
  }, [data]);

  if (!data) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)]">
        <StudioHeader />
        <div className="flex items-center justify-center py-24 text-sm text-[var(--text-secondary)]">
          Loading wizard...
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/80 px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-violet-500 focus:outline-none";

  const runAiGeneration = async () => {
    setAiLoading(true);
    setAiMessage(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate-resume",
          language: data.preferences.language,
          tone: "professional",
          jobDescription: data.preferences.targetJobDescription,
          context: {
            fullName: data.personal.fullName,
            title: data.personal.professionalTitle || data.preferences.targetJobTitle,
            introduction: data.preferences.personalIntroduction,
            objective: data.preferences.careerObjective,
            education: data.education,
            experience: data.noExperience ? [] : data.experience,
            skills: data.skills,
            projects: data.projects,
          },
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiMessage(json.error || "AI is unavailable right now. You can continue manually.");
      } else if (json.result) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                summary: json.result,
                aiSuggestions: json.suggestedSkills || [],
              }
            : prev
        );
        setAiMessage("Professional summary generated from your verified details.");
      }
    } catch {
      setAiMessage("Could not connect to AI service. Manual editing remains available.");
    } finally {
      setAiLoading(false);
    }
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    setData((prev) =>
      prev
        ? {
            ...prev,
            skills: {
              ...prev.skills,
              [skillBucket]: Array.from(new Set([...prev.skills[skillBucket], trimmed])),
            },
          }
        : prev
    );
    setSkillInput("");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <StudioHeader />
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-mono-tech text-[var(--text-secondary)] mb-2">
            <span>
              Step {step + 1} of {STEPS.length} — {STEPS[step]}
            </span>
            <span>Auto-saved locally</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-300"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8 min-h-[420px]">
          {step === 0 && (
            <div className="space-y-5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Choose Document Type
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {DOC_TYPES.map((dt) => {
                  const active = data.documentType === dt.id;
                  return (
                    <button
                      key={dt.id}
                      type="button"
                      onClick={() => setData({ ...data, documentType: dt.id })}
                      className={cn(
                        "rounded-2xl border p-4 text-left transition",
                        active
                          ? "border-violet-500 bg-violet-500/10"
                          : "border-[var(--border-subtle)] hover:border-violet-500/30"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-sm">{dt.label}</p>
                        {active && <Check className="h-4 w-4 text-violet-400" />}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{dt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Personal Information</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium block mb-1">Full Name</label>
                  <input
                    className={inputCls}
                    value={data.personal.fullName}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, fullName: e.target.value } })}
                    placeholder="e.g. Aayush Sharma"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Professional Title</label>
                  <input
                    className={inputCls}
                    value={data.personal.professionalTitle}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, professionalTitle: e.target.value } })}
                    placeholder="e.g. Software Developer"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Email</label>
                  <input
                    type="email"
                    className={inputCls}
                    value={data.personal.email}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, email: e.target.value } })}
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Phone Number</label>
                  <input
                    className={inputCls}
                    value={data.personal.phone}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, phone: e.target.value } })}
                    placeholder="+977 ..."
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">City</label>
                  <input
                    className={inputCls}
                    value={data.personal.city}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, city: e.target.value } })}
                    placeholder="Kathmandu"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Country</label>
                  <input
                    className={inputCls}
                    value={data.personal.country}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, country: e.target.value } })}
                    placeholder="Nepal"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">LinkedIn (Optional)</label>
                  <input
                    className={inputCls}
                    value={data.personal.linkedin}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, linkedin: e.target.value } })}
                    placeholder="linkedin.com/in/..."
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">GitHub / Portfolio (Optional)</label>
                  <input
                    className={inputCls}
                    value={data.personal.github}
                    onChange={(e) => setData({ ...data, personal: { ...data.personal, github: e.target.value } })}
                    placeholder="github.com/..."
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Career Preferences</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium block mb-1">Target Job Title</label>
                  <input
                    className={inputCls}
                    value={data.preferences.targetJobTitle}
                    onChange={(e) => setData({ ...data, preferences: { ...data.preferences, targetJobTitle: e.target.value } })}
                    placeholder="e.g. Frontend Developer"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Preferred Language</label>
                  <select
                    className={inputCls}
                    value={data.preferences.language}
                    onChange={(e) =>
                      setData({
                        ...data,
                        preferences: { ...data.preferences, language: e.target.value as "en" | "ne" },
                      })
                    }
                  >
                    <option value="en">English</option>
                    <option value="ne">Nepali (नेपाली)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Personal Introduction / Career Objective</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={data.preferences.personalIntroduction}
                  onChange={(e) =>
                    setData({
                      ...data,
                      preferences: { ...data.preferences, personalIntroduction: e.target.value },
                    })
                  }
                  placeholder="Share only truthful facts about your background and career direction..."
                />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Target Job Description (Optional)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={data.preferences.targetJobDescription}
                  onChange={(e) =>
                    setData({
                      ...data,
                      preferences: { ...data.preferences, targetJobDescription: e.target.value },
                    })
                  }
                  placeholder="Paste the job posting to tailor wording and keywords..."
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">Education</h1>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      education: [
                        ...data.education,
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
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </button>
              </div>

              {data.education.length === 0 && (
                <p className="text-sm text-[var(--text-secondary)]">
                  No entries yet. Click &ldquo;Add Education&rdquo; to include your academic history.
                </p>
              )}

              {data.education.map((edu, idx) => (
                <div key={edu.id} className="rounded-2xl border border-[var(--border-subtle)] p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono-tech text-violet-400">Education #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setData({ ...data, education: data.education.filter((e) => e.id !== edu.id) })
                      }
                      className="text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => {
                        const list = [...data.education];
                        list[idx] = { ...edu, institution: e.target.value };
                        setData({ ...data, education: list });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Degree"
                      value={edu.degree}
                      onChange={(e) => {
                        const list = [...data.education];
                        list[idx] = { ...edu, degree: e.target.value };
                        setData({ ...data, education: list });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Field of Study"
                      value={edu.fieldOfStudy}
                      onChange={(e) => {
                        const list = [...data.education];
                        list[idx] = { ...edu, fieldOfStudy: e.target.value };
                        setData({ ...data, education: list });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Grade / GPA (optional)"
                      value={edu.grade}
                      onChange={(e) => {
                        const list = [...data.education];
                        list[idx] = { ...edu, grade: e.target.value };
                        setData({ ...data, education: list });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-2xl font-bold">Work Experience</h1>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.noExperience}
                      onChange={(e) => setData({ ...data, noExperience: e.target.checked })}
                      className="rounded border-violet-500"
                    />
                    I Have No Work Experience
                  </label>
                  {!data.noExperience && (
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          experience: [
                            ...data.experience,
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
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Role
                    </button>
                  )}
                </div>
              </div>

              {data.noExperience ? (
                <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/5 p-5 text-sm text-[var(--text-secondary)]">
                  Great! We will highlight your education, skills, and projects instead of work experience.
                </div>
              ) : (
                data.experience.map((exp, idx) => (
                  <div key={exp.id} className="rounded-2xl border border-[var(--border-subtle)] p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-xs font-mono-tech text-cyan-400">Experience #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setData({ ...data, experience: data.experience.filter((e) => e.id !== exp.id) })
                        }
                        className="text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        className={inputCls}
                        placeholder="Company Name"
                        value={exp.companyName}
                        onChange={(e) => {
                          const list = [...data.experience];
                          list[idx] = { ...exp, companyName: e.target.value };
                          setData({ ...data, experience: list });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Job Title"
                        value={exp.jobTitle}
                        onChange={(e) => {
                          const list = [...data.experience];
                          list[idx] = { ...exp, jobTitle: e.target.value };
                          setData({ ...data, experience: list });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="Start Date (e.g. Jan 2024)"
                        value={exp.startDate}
                        onChange={(e) => {
                          const list = [...data.experience];
                          list[idx] = { ...exp, startDate: e.target.value };
                          setData({ ...data, experience: list });
                        }}
                      />
                      <input
                        className={inputCls}
                        placeholder="End Date or Present"
                        value={exp.endDate}
                        onChange={(e) => {
                          const list = [...data.experience];
                          list[idx] = { ...exp, endDate: e.target.value };
                          setData({ ...data, experience: list });
                        }}
                      />
                    </div>
                    <textarea
                      rows={3}
                      className={inputCls}
                      placeholder="Responsibilities (one per line)..."
                      value={exp.responsibilities}
                      onChange={(e) => {
                        const list = [...data.experience];
                        list[idx] = { ...exp, responsibilities: e.target.value };
                        setData({ ...data, experience: list });
                      }}
                    />
                  </div>
                ))
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Skills</h1>
              <div className="flex flex-wrap gap-2">
                <select
                  className={cn(inputCls, "w-auto")}
                  value={skillBucket}
                  onChange={(e) => setSkillBucket(e.target.value as typeof skillBucket)}
                >
                  <option value="technical">Technical Skills</option>
                  <option value="professional">Professional Skills</option>
                  <option value="tools">Software &amp; Tools</option>
                  <option value="soft">Soft Skills</option>
                </select>
                <input
                  className={cn(inputCls, "flex-1 min-w-[180px]")}
                  placeholder="Type a skill and press Add..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Add
                </button>
              </div>

              {(["technical", "professional", "tools", "soft"] as const).map((bucket) =>
                data.skills[bucket].length > 0 ? (
                  <div key={bucket} className="space-y-1.5">
                    <p className="text-xs font-mono-tech uppercase text-[var(--text-secondary)]">
                      {bucket}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {data.skills[bucket].map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() =>
                              setData({
                                ...data,
                                skills: {
                                  ...data.skills,
                                  [bucket]: data.skills[bucket].filter((item) => item !== s),
                                },
                              })
                            }
                            className="text-slate-400 hover:text-rose-400"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">Projects &amp; Certifications</h1>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      projects: [
                        ...data.projects,
                        { id: generateId("proj"), title: "", role: "", link: "", description: "", highlights: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Project
                </button>
              </div>
              {data.projects.map((p, idx) => (
                <div key={p.id} className="rounded-2xl border border-[var(--border-subtle)] p-4 space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-xs font-mono-tech text-violet-400">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setData({ ...data, projects: data.projects.filter((item) => item.id !== p.id) })}
                      className="text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder="Project Title"
                      value={p.title}
                      onChange={(e) => {
                        const list = [...data.projects];
                        list[idx] = { ...p, title: e.target.value };
                        setData({ ...data, projects: list });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Live URL (optional)"
                      value={p.link}
                      onChange={(e) => {
                        const list = [...data.projects];
                        list[idx] = { ...p, link: e.target.value };
                        setData({ ...data, projects: list });
                      }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Short description..."
                    value={p.description}
                    onChange={(e) => {
                      const list = [...data.projects];
                      list[idx] = { ...p, description: e.target.value };
                      setData({ ...data, projects: list });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {step === 7 && (
            <div className="space-y-5 text-center py-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-500/15 text-violet-400">
                <Sparkles className="h-8 w-8" />
              </div>
              <h1 className="font-display text-3xl font-bold">Generate with AI</h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
                Our server-side OpenAI assistant polishes your summary using only
                the facts you provided — never inventing experience or achievements.
              </p>

              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                I consent to processing my entered resume text with the AI service.
              </label>

              <div>
                <button
                  type="button"
                  disabled={!consent || aiLoading}
                  onClick={runAiGeneration}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Generate My Professional Resume
                </button>
              </div>

              {aiMessage && (
                <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 text-xs text-[var(--text-primary)]">
                  {aiMessage}
                </div>
              )}

              <div className="text-left max-w-2xl mx-auto pt-4">
                <label className="text-xs font-medium block mb-1.5">
                  Professional Summary (Editable manually anytime)
                </label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={data.summary}
                  onChange={(e) => setData({ ...data, summary: e.target.value })}
                  placeholder="Your AI-generated or manually written professional summary..."
                />
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Select Template</h1>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {RESUME_TEMPLATES.map((tpl) => {
                  const active = data.design.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          design: { ...data.design, templateId: tpl.id, accentColor: tpl.defaultAccent },
                        })
                      }
                      className={cn(
                        "rounded-2xl border p-3.5 text-left transition",
                        active ? "border-violet-500 bg-violet-500/10" : "border-[var(--border-subtle)]"
                      )}
                    >
                      <div className="h-1.5 w-10 rounded-full mb-2" style={{ backgroundColor: tpl.defaultAccent }} />
                      <p className="text-sm font-semibold">{tpl.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{tpl.category}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold">Ready to Customize &amp; Download</h1>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Open the full 3-panel Editor to drag sections, refine styling, use AI, and export PDF.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/resume-builder/editor")}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Open Live Editor
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-[420px] overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-slate-200 p-4 flex justify-center">
                <div className="origin-top scale-[0.55] -mb-[42%]">
                  <ResumeA4Preview data={data} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-medium disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--text-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--bg-main)]"
            >
              Next <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/resume-builder/editor")}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white"
            >
              Launch Editor <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
