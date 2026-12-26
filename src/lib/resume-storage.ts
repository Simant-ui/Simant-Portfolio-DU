import { ResumeData, CoverLetterData } from "@/types/resume";
import { EMPTY_RESUME, SAMPLE_PREVIEW_RESUME } from "@/lib/templates";

const RESUME_KEY = "simant_ai_resume_draft_v1";
const COVER_LETTER_KEY = "simant_ai_cover_letter_v1";

export function loadResumeDraft(): ResumeData {
  if (typeof window === "undefined") return SAMPLE_PREVIEW_RESUME;
  try {
    const raw = window.localStorage.getItem(RESUME_KEY);
    if (!raw) return SAMPLE_PREVIEW_RESUME;
    const parsed = JSON.parse(raw) as Partial<ResumeData>;
    const hasPersonal =
      Boolean(parsed.personal?.fullName?.trim()) ||
      Boolean(parsed.summary?.trim()) ||
      (parsed.experience?.length ?? 0) > 0 ||
      (parsed.education?.length ?? 0) > 0;
    if (!hasPersonal) {
      return {
        ...SAMPLE_PREVIEW_RESUME,
        design: { ...SAMPLE_PREVIEW_RESUME.design, ...(parsed.design || {}) },
      };
    }
    return {
      ...EMPTY_RESUME,
      ...parsed,
      personal: { ...EMPTY_RESUME.personal, ...(parsed.personal || {}) },
      preferences: { ...EMPTY_RESUME.preferences, ...(parsed.preferences || {}) },
      skills: { ...EMPTY_RESUME.skills, ...(parsed.skills || {}) },
      design: { ...EMPTY_RESUME.design, ...(parsed.design || {}) },
    };
  } catch {
    return SAMPLE_PREVIEW_RESUME;
  }
}

export function saveResumeDraft(data: ResumeData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      RESUME_KEY,
      JSON.stringify({ ...data, updatedAt: new Date().toISOString() })
    );
  } catch {
    // Ignore quota errors
  }
}

export function loadCoverLetterDraft(): CoverLetterData {
  const fallback: CoverLetterData = {
    id: "cl_default",
    applicantName: "",
    applicantEmail: "",
    applicantPhone: "",
    applicantLocation: "Nepal",
    targetCompany: "",
    targetPosition: "",
    jobDescription: "",
    relevantSkills: "",
    relevantExperience: "",
    tone: "professional",
    language: "en",
    content: "",
    accentColor: "#7C3AED",
    updatedAt: new Date().toISOString(),
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(COVER_LETTER_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<CoverLetterData>) };
  } catch {
    return fallback;
  }
}

export function saveCoverLetterDraft(data: CoverLetterData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      COVER_LETTER_KEY,
      JSON.stringify({ ...data, updatedAt: new Date().toISOString() })
    );
  } catch {
    // Ignore quota errors
  }
}
