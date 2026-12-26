import { z } from "zod";

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional().default(""),
  service: z.string().trim().max(120).optional().default(""),
  budget: z.string().trim().max(80).optional().default(""),
  subject: z.string().trim().min(3, "Please add a short subject.").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  website: z.string().max(0).optional().default(""), // Honeypot spam trap
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  email: z.string().trim().email("Valid email is required."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required."),
  password: z.string().min(1, "Password is required."),
});

export const aiGenerateSchema = z.object({
  action: z.enum([
    "generate-resume",
    "summary",
    "objective",
    "rewrite-experience",
    "improve-project",
    "grammar",
    "shorten",
    "expand",
    "tone",
    "suggest-skills",
    "tailor",
    "translate",
    "cover-letter",
  ]),
  language: z.enum(["en", "ne"]).optional().default("en"),
  tone: z.enum(["professional", "confident", "warm", "concise"]).optional().default("professional"),
  text: z.string().max(10000).optional().default(""),
  jobDescription: z.string().max(6000).optional().default(""),
  context: z.record(z.unknown()).optional().default({}),
  consent: z.boolean().refine((v) => v === true, {
    message: "User consent is required before AI processing.",
  }),
});
