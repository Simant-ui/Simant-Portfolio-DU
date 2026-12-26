"use client";

import React from "react";
import { Mail, MapPin, Phone, Globe, Linkedin, Github } from "lucide-react";
import { ResumeData, ResumeSectionKey } from "@/types/resume";
import { cn } from "@/lib/utils";

interface ResumePreviewProps {
  data: ResumeData;
  compact?: boolean;
}

export function ResumeA4Preview({ data, compact = false }: ResumePreviewProps) {
  const { personal, design, summary, education, experience, skills, projects, additional, noExperience } = data;
  const accent = design.accentColor || "#7C3AED";
  const template = design.templateId;
  const hidden = new Set(design.hiddenSections || []);

  const isBanner =
    template === "modern-executive" ||
    template === "business-leader" ||
    template === "marketing-sales";
  const isTwoCol =
    template === "modern-two-column" ||
    template === "software-engineer" ||
    template === "creative-designer" ||
    template === "international-professional";
  const isClassic =
    template === "classic-corporate" ||
    template === "elegant-professional" ||
    template === "academic-cv" ||
    template === "finance-accounting";
  const isMonochrome = template === "premium-monochrome" || template === "ats-essential";

  const effectiveAccent = isMonochrome ? "#0F172A" : accent;

  const fontClass =
    design.fontFamily === "Georgia"
      ? "font-serif"
      : design.fontFamily === "Space Grotesk"
      ? "font-display"
      : design.fontFamily === "Noto Sans Devanagari" || data.preferences.language === "ne"
      ? "font-nepali"
      : "font-sans";

  const sizeClass =
    design.fontSize === "compact"
      ? "text-[9.5px]"
      : design.fontSize === "comfortable"
      ? "text-[11.5px]"
      : "text-[10.5px]";

  const lineClass =
    design.lineSpacing === "tight"
      ? "leading-[1.3]"
      : design.lineSpacing === "relaxed"
      ? "leading-[1.65]"
      : "leading-[1.48]";

  const padClass =
    design.pageMargin === "narrow"
      ? "p-7"
      : design.pageMargin === "wide"
      ? "p-12"
      : "p-9";

  const contactItems = [
    personal.email && { icon: Mail, text: personal.email },
    personal.phone && { icon: Phone, text: personal.phone },
    (personal.city || personal.country) && {
      icon: MapPin,
      text: [personal.city, personal.country].filter(Boolean).join(", "),
    },
    personal.linkedin && { icon: Linkedin, text: personal.linkedin },
    personal.github && { icon: Github, text: personal.github },
    personal.portfolio && { icon: Globe, text: personal.portfolio },
  ].filter(Boolean) as { icon: React.ComponentType<{ className?: string }>; text: string }[];

  const renderSectionTitle = (title: string) => (
    <h3
      className={cn(
        "uppercase font-bold tracking-[0.12em] mb-2 pb-1 border-b text-[10px]",
        isClassic ? "text-center tracking-[0.18em]" : "text-left"
      )}
      style={{
        color: effectiveAccent,
        borderColor: isMonochrome ? "#cbd5e1" : `${effectiveAccent}40`,
      }}
    >
      {title}
    </h3>
  );

  const renderSectionBody = (key: ResumeSectionKey) => {
    if (hidden.has(key)) return null;

    if (key === "summary" && summary.trim()) {
      return (
        <section key="summary" className="mb-4 break-inside-avoid">
          {renderSectionTitle(data.preferences.language === "ne" ? "व्यावसायिक सारांश" : "Professional Summary")}
          <p className="text-slate-700 whitespace-pre-line">{summary}</p>
        </section>
      );
    }

    if (key === "experience" && !noExperience && experience.length > 0) {
      return (
        <section key="experience" className="mb-4">
          {renderSectionTitle(data.preferences.language === "ne" ? "कार्य अनुभव" : "Work Experience")}
          <div className="space-y-3">
            {experience.map((exp) => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {exp.jobTitle || "Role Title"}
                    {exp.companyName ? (
                      <span className="font-semibold" style={{ color: effectiveAccent }}>
                        {" "}
                        · {exp.companyName}
                      </span>
                    ) : null}
                  </p>
                  <span className="text-[9.5px] text-slate-500 shrink-0">
                    {[exp.startDate, exp.currentlyWorking ? "Present" : exp.endDate]
                      .filter(Boolean)
                      .join(" – ")}
                  </span>
                </div>
                {(exp.employmentType || exp.location) && (
                  <p className="text-[9.5px] text-slate-500 mb-1">
                    {[exp.employmentType, exp.location].filter(Boolean).join(" | ")}
                  </p>
                )}
                {exp.responsibilities && (
                  <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                    {exp.responsibilities
                      .split("\n")
                      .filter((l) => l.trim())
                      .map((line, i) => (
                        <li key={i}>{line.replace(/^[-•*]\s*/, "")}</li>
                      ))}
                  </ul>
                )}
                {exp.achievements && (
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                    {exp.achievements
                      .split("\n")
                      .filter((l) => l.trim())
                      .map((line, i) => (
                        <li key={i}>{line.replace(/^[-•*]\s*/, "")}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "education" && education.length > 0) {
      return (
        <section key="education" className="mb-4">
          {renderSectionTitle(data.preferences.language === "ne" ? "शिक्षा" : "Education")}
          <div className="space-y-2.5">
            {education.map((edu) => (
              <div key={edu.id} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {[edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ") || edu.institution}
                  </p>
                  <span className="text-[9.5px] text-slate-500 shrink-0">
                    {[edu.startDate, edu.currentlyStudying ? "Present" : edu.endDate]
                      .filter(Boolean)
                      .join(" – ")}
                  </span>
                </div>
                <p className="text-slate-600">
                  {edu.institution}
                  {edu.grade ? ` · Grade/GPA: ${edu.grade}` : ""}
                </p>
                {edu.achievements && (
                  <p className="text-slate-700 mt-0.5">{edu.achievements}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "skills") {
      const hasAny =
        skills.technical.length > 0 ||
        skills.professional.length > 0 ||
        skills.soft.length > 0 ||
        skills.tools.length > 0 ||
        skills.languages.some((l) => l.name);
      if (!hasAny) return null;

      return (
        <section key="skills" className="mb-4 break-inside-avoid">
          {renderSectionTitle(data.preferences.language === "ne" ? "सीप तथा भाषाहरू" : "Skills & Languages")}
          <div className="space-y-1.5 text-slate-700">
            {skills.technical.length > 0 && (
              <p>
                <span className="font-semibold text-slate-900">Technical: </span>
                {skills.technical.join(", ")}
              </p>
            )}
            {skills.professional.length > 0 && (
              <p>
                <span className="font-semibold text-slate-900">Professional: </span>
                {skills.professional.join(", ")}
              </p>
            )}
            {skills.tools.length > 0 && (
              <p>
                <span className="font-semibold text-slate-900">Tools: </span>
                {skills.tools.join(", ")}
              </p>
            )}
            {skills.soft.length > 0 && (
              <p>
                <span className="font-semibold text-slate-900">Soft Skills: </span>
                {skills.soft.join(", ")}
              </p>
            )}
            {skills.languages.some((l) => l.name) && (
              <p>
                <span className="font-semibold text-slate-900">Languages: </span>
                {skills.languages
                  .filter((l) => l.name)
                  .map((l) => `${l.name} (${l.proficiency})`)
                  .join(", ")}
              </p>
            )}
          </div>
        </section>
      );
    }

    if (key === "projects" && projects.length > 0) {
      return (
        <section key="projects" className="mb-4">
          {renderSectionTitle(data.preferences.language === "ne" ? "परियोजनाहरू" : "Projects")}
          <div className="space-y-2.5">
            {projects.map((p) => (
              <div key={p.id} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {p.title}
                    {p.role ? <span className="font-normal text-slate-600"> — {p.role}</span> : null}
                  </p>
                  {p.link && (
                    <span className="text-[9px] truncate max-w-[160px]" style={{ color: effectiveAccent }}>
                      {p.link}
                    </span>
                  )}
                </div>
                {p.description && <p className="text-slate-700">{p.description}</p>}
                {p.highlights && <p className="text-slate-600 text-[9.5px]">{p.highlights}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "certifications") {
      const items = additional.filter((a) => a.kind === "certification" || a.kind === "training");
      if (items.length === 0) return null;
      return (
        <section key="certifications" className="mb-4 break-inside-avoid">
          {renderSectionTitle("Certifications & Training")}
          <div className="space-y-1.5">
            {items.map((item) => (
              <div key={item.id}>
                <p className="font-semibold text-slate-900">
                  {item.title}
                  {item.subtitle ? ` — ${item.subtitle}` : ""}
                  {item.date ? <span className="font-normal text-slate-500"> ({item.date})</span> : null}
                </p>
                {item.description && <p className="text-slate-600">{item.description}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "additional") {
      const items = additional.filter((a) => a.kind !== "certification" && a.kind !== "training");
      if (items.length === 0) return null;
      return (
        <section key="additional" className="mb-4 break-inside-avoid">
          {renderSectionTitle("Additional Information")}
          <div className="space-y-1.5">
            {items.map((item) => (
              <div key={item.id}>
                <p className="font-semibold text-slate-900">
                  {item.title}
                  {item.subtitle ? ` — ${item.subtitle}` : ""}
                  {item.date ? <span className="font-normal text-slate-500"> ({item.date})</span> : null}
                </p>
                {item.description && <p className="text-slate-600">{item.description}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  // Layout 1: Two-column / Creative Sidebar
  if (isTwoCol) {
    const sidebarKeys: ResumeSectionKey[] = ["skills", "education", "certifications", "additional"];
    const mainKeys = design.sectionOrder.filter((k) => !sidebarKeys.includes(k));
    const sideOrdered = design.sectionOrder.filter((k) => sidebarKeys.includes(k));

    return (
      <div
        className={cn(
          "a4-page shadow-xl overflow-hidden grid grid-cols-12",
          fontClass,
          sizeClass,
          lineClass,
          compact && "pointer-events-none"
        )}
      >
        <aside
          className={cn("col-span-4 p-6 text-white flex flex-col gap-4")}
          style={{
            backgroundColor: template === "creative-designer" ? effectiveAccent : "#0F172A",
          }}
        >
          {design.showPhoto && personal.photoDataUrl && (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName || "Profile"}
              className="h-24 w-24 rounded-2xl object-cover border-2 border-white/25 mx-auto"
            />
          )}
          <div>
            <h1 className="text-lg font-bold leading-tight text-white">
              {personal.fullName || "Your Name"}
            </h1>
            {personal.professionalTitle && (
              <p className="mt-1 text-[10px] text-white/80 font-medium">
                {personal.professionalTitle}
              </p>
            )}
          </div>
          <div className="space-y-1.5 text-[9.5px] text-white/85 border-t border-white/15 pt-3">
            {contactItems.map((c, i) => (
              <p key={i} className="flex items-start gap-1.5 break-all">
                <c.icon className="h-3 w-3 shrink-0 mt-0.5 text-white/70" />
                <span>{c.text}</span>
              </p>
            ))}
          </div>
          <div className="bg-white rounded-xl p-3 text-slate-800 space-y-2 mt-1">
            {sideOrdered.map((k) => renderSectionBody(k))}
          </div>
        </aside>

        <div className="col-span-8 p-7 bg-white text-slate-900">
          {mainKeys.map((k) => renderSectionBody(k))}
        </div>
      </div>
    );
  }

  // Layout 2: Modern Executive Banner / Classic / Single Column / Minimal / ATS
  return (
    <div
      className={cn(
        "a4-page shadow-xl overflow-hidden flex flex-col",
        fontClass,
        sizeClass,
        lineClass,
        compact && "pointer-events-none"
      )}
    >
      {isBanner ? (
        <header
          className="px-9 py-7 text-white flex items-center justify-between gap-5"
          style={{ backgroundColor: effectiveAccent }}
        >
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">
              {personal.fullName || "Your Name"}
            </h1>
            {personal.professionalTitle && (
              <p className="text-xs font-medium text-white/85">
                {personal.professionalTitle}
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 pt-2 text-[9.5px] text-white/80">
              {contactItems.map((c, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  <c.icon className="h-3 w-3" />
                  {c.text}
                </span>
              ))}
            </div>
          </div>
          {design.showPhoto && personal.photoDataUrl && (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName || "Profile"}
              className="h-20 w-20 rounded-xl object-cover border-2 border-white/30 shrink-0"
            />
          )}
        </header>
      ) : (
        <header
          className={cn(
            padClass,
            "pb-4 border-b-2",
            isClassic && "text-center"
          )}
          style={{ borderColor: effectiveAccent }}
        >
          <div className={cn("flex items-center gap-5", isClassic ? "justify-center flex-col" : "justify-between")}>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {personal.fullName || "Your Name"}
              </h1>
              {personal.professionalTitle && (
                <p className="mt-0.5 text-xs font-semibold" style={{ color: effectiveAccent }}>
                  {personal.professionalTitle}
                </p>
              )}
              <div
                className={cn(
                  "flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[9.5px] text-slate-600",
                  isClassic && "justify-center"
                )}
              >
                {contactItems.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    <c.icon className="h-3 w-3 text-slate-400" />
                    {c.text}
                  </span>
                ))}
              </div>
            </div>
            {design.showPhoto && personal.photoDataUrl && (
              <img
                src={personal.photoDataUrl}
                alt={personal.fullName || "Profile"}
                className="h-18 w-18 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            )}
          </div>
        </header>
      )}

      <div className={cn(padClass, isBanner ? "pt-6" : "pt-5", "flex-1")}>
        {design.sectionOrder.map((k) => renderSectionBody(k))}
      </div>
    </div>
  );
}
