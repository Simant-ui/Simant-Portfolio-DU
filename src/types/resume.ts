export type DocumentType =
  | "professional-resume"
  | "detailed-cv"
  | "fresher-resume"
  | "student-resume"
  | "internship-resume"
  | "experienced-resume"
  | "career-change-resume";

export type TemplateCategory =
  | "Professional"
  | "Modern"
  | "Minimal"
  | "Creative"
  | "Student"
  | "Executive"
  | "ATS-Friendly";

export type TemplateId =
  | "minimal-professional"
  | "modern-executive"
  | "classic-corporate"
  | "ats-essential"
  | "creative-designer"
  | "software-engineer"
  | "student-starter"
  | "elegant-professional"
  | "business-leader"
  | "modern-two-column"
  | "academic-cv"
  | "premium-monochrome"
  | "finance-accounting"
  | "marketing-sales"
  | "international-professional";

export type ResumeSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "additional";

export interface ResumePersonal {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  linkedin: string;
  github: string;
  portfolio: string;
  photoDataUrl?: string;
}

export interface ResumePreferences {
  targetJobTitle: string;
  targetIndustry: string;
  experienceLevel: "student" | "fresher" | "junior" | "mid" | "senior";
  careerObjective: string;
  personalIntroduction: string;
  targetJobDescription: string;
  language: "en" | "ne";
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  currentlyStudying: boolean;
  grade: string;
  achievements: string;
}

export interface ExperienceEntry {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string;
  achievements: string;
}

export interface SkillGroup {
  technical: string[];
  professional: string[];
  soft: string[];
  tools: string[];
  languages: { name: string; proficiency: string }[];
}

export interface ProjectEntry {
  id: string;
  title: string;
  role: string;
  link: string;
  description: string;
  highlights: string;
}

export interface AdditionalEntry {
  id: string;
  kind:
    | "certification"
    | "training"
    | "award"
    | "internship"
    | "volunteer"
    | "publication"
    | "reference"
    | "interest"
    | "custom";
  title: string;
  subtitle: string;
  date: string;
  description: string;
}

export interface ResumeDesignSettings {
  templateId: TemplateId;
  accentColor: string;
  fontFamily: "Inter" | "Space Grotesk" | "Georgia" | "Noto Sans Devanagari";
  fontSize: "compact" | "normal" | "comfortable";
  lineSpacing: "tight" | "normal" | "relaxed";
  pageMargin: "narrow" | "normal" | "wide";
  showPhoto: boolean;
  sectionOrder: ResumeSectionKey[];
  hiddenSections: ResumeSectionKey[];
}

export interface ResumeData {
  id: string;
  documentName: string;
  documentType: DocumentType;
  personal: ResumePersonal;
  preferences: ResumePreferences;
  summary: string;
  noExperience: boolean;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillGroup;
  projects: ProjectEntry[];
  additional: AdditionalEntry[];
  design: ResumeDesignSettings;
  aiSuggestions?: string[];
  updatedAt: string;
}

export interface CoverLetterData {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantLocation: string;
  targetCompany: string;
  targetPosition: string;
  jobDescription: string;
  relevantSkills: string;
  relevantExperience: string;
  tone: "professional" | "confident" | "warm" | "concise";
  language: "en" | "ne";
  content: string;
  accentColor: string;
  updatedAt: string;
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  category: TemplateCategory;
  description: string;
  atsFriendly: boolean;
  layout: "single" | "two-column" | "sidebar" | "banner" | "classic";
  defaultAccent: string;
}
