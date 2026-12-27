import { z } from "zod";

export const DEFAULT_PROBLEM_CATEGORIES = [
  "Personal Life Problems",
  "Career and Job Problems",
  "Education and Study Problems",
  "Business Problems",
  "Startup Challenges",
  "Financial Challenges",
  "Family Problems",
  "Relationship Problems",
  "Technology Problems",
  "Website and Software Problems",
  "Productivity and Time Management",
  "Personal Development",
  "Other Problems",
] as const;

export const PROBLEM_STATUSES = [
  "New",
  "Under Review",
  "Awaiting Additional Information",
  "Response Prepared",
  "Replied",
  "Support in Progress",
  "Follow-up Required",
  "Resolved",
  "Closed",
  "Archived",
] as const;

export const PROBLEM_PRIORITIES = ["Low", "Normal", "High", "Urgent Review"] as const;

export const SAFETY_NOTICE =
  "This platform provides general guidance and support. It is not an emergency service or a substitute for qualified medical, mental health, legal, or financial professionals.";

export function detectUrgentSafety(text: string): boolean {
  const lower = (text || "").toLowerCase();
  const terms = [
    "suicide",
    "self-harm",
    "self harm",
    "kill myself",
    "end my life",
    "immediate danger",
    "physical abuse",
    "medical emergency",
    "want to die",
  ];
  return terms.some((t) => lower.includes(t));
}

export const problemSubmissionSchema = z.object({
  fullName: z.string().trim().max(140).optional().default("Anonymous"),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional().default(""),
  whatsapp: z.string().trim().max(40).optional().default(""),
  category: z.string().trim().min(2, "Please choose a category.").max(120),
  title: z.string().trim().min(4, "Please provide a brief problem title.").max(200),
  description: z.string().trim().min(15, "Please describe your problem (at least 15 characters).").max(6000),
  duration: z.string().trim().max(120).optional().default(""),
  alreadyTried: z.string().trim().max(2000).optional().default(""),
  expectedSupport: z.string().trim().max(2000).optional().default(""),
  preferredContact: z.enum(["Email", "Phone", "WhatsApp", "Online Meeting"]).default("Email"),
  consentToContact: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent so we can review and contact you.",
  }),
  aiConsent: z.boolean().optional().default(false),
  honeypot: z.string().max(0).optional().default(""),
});
