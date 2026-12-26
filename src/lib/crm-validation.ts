import { z } from "zod";

const contactMethod = z.enum(["Email", "Phone", "WhatsApp", "Online Meeting"]).default("Email");

export const businessIdeaSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(40),
  whatsapp: z.string().trim().max(40).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  country: z.string().trim().max(80).optional().default("Nepal"),
  linkedin: z.string().trim().max(240).optional().default(""),
  website: z.string().trim().max(240).optional().default(""),
  ideaTitle: z.string().trim().min(3, "Business idea title is required.").max(180),
  startupName: z.string().trim().max(140).optional().default(""),
  category: z.string().trim().min(2, "Category is required.").max(120),
  shortSummary: z.string().trim().min(10, "Please add a brief summary (10+ characters).").max(600),
  detailedIdea: z.string().trim().max(6000).optional().default(""),
  problemSolved: z.string().trim().max(2000).optional().default(""),
  proposedSolution: z.string().trim().max(2000).optional().default(""),
  targetCustomers: z.string().trim().max(1000).optional().default(""),
  targetMarket: z.string().trim().max(1000).optional().default(""),
  revenueModel: z.string().trim().max(1000).optional().default(""),
  competitiveAdvantage: z.string().trim().max(1000).optional().default(""),
  businessStage: z.string().trim().max(80).optional().default("Just an Idea"),
  collaborationTypes: z.array(z.string()).optional().default([]),
  estimatedBudget: z.string().trim().max(80).optional().default("Not Decided Yet"),
  expectedTimeline: z.string().trim().max(120).optional().default(""),
  teamSize: z.string().trim().max(60).optional().default(""),
  requiredSupport: z.string().trim().max(2000).optional().default(""),
  preferredContact: contactMethod,
  additionalMessage: z.string().trim().max(3000).optional().default(""),
  consentToContact: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent to be contacted regarding your submission.",
  }),
  honeypot: z.string().max(0).optional().default(""),
});

export const contactInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(3, "Subject is required.").max(180),
  category: z.string().trim().max(100).optional().default("General Inquiry"),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(4000),
  preferredContact: contactMethod,
  consentToContact: z.boolean().optional().default(true),
  honeypot: z.string().max(0).optional().default(""),
});

export const serviceInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  companyName: z.string().trim().max(140).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(40),
  whatsapp: z.string().trim().max(40).optional().default(""),
  service: z.string().trim().min(2, "Please select a service.").max(120),
  projectTitle: z.string().trim().min(3, "Project title is required.").max(180),
  projectDescription: z.string().trim().min(10, "Please describe your project.").max(4000),
  projectRequirements: z.string().trim().max(2000).optional().default(""),
  estimatedBudget: z.string().trim().max(80).optional().default("Not Decided Yet"),
  expectedTimeline: z.string().trim().max(120).optional().default(""),
  preferredContact: contactMethod,
  additionalMessage: z.string().trim().max(2000).optional().default(""),
  consentToContact: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent to be contacted.",
  }),
  honeypot: z.string().max(0).optional().default(""),
});

export const partnershipRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  companyName: z.string().trim().min(2, "Company or organization name is required.").max(140),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(40),
  website: z.string().trim().max(240).optional().default(""),
  partnershipType: z.string().trim().min(2, "Partnership type is required.").max(100),
  businessBackground: z.string().trim().max(2500).optional().default(""),
  proposedPartnership: z.string().trim().min(10, "Please describe your proposed partnership.").max(4000),
  expectedContribution: z.string().trim().max(2000).optional().default(""),
  requiredSupport: z.string().trim().max(2000).optional().default(""),
  expectedTimeline: z.string().trim().max(120).optional().default(""),
  additionalMessage: z.string().trim().max(2000).optional().default(""),
  preferredContact: contactMethod,
  consentToContact: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent to be contacted.",
  }),
  honeypot: z.string().max(0).optional().default(""),
});

export const meetingRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(40),
  meetingPurpose: z.string().trim().min(4, "Meeting purpose is required.").max(300),
  preferredDate: z.string().trim().min(6, "Please pick a preferred date."),
  preferredTime: z.string().trim().min(3, "Please pick a preferred time."),
  timeZone: z.string().trim().max(80).optional().default("Asia/Kathmandu"),
  meetingType: z
    .enum(["Phone Call", "Online Meeting", "In-person Meeting", "WhatsApp Discussion"])
    .default("Online Meeting"),
  additionalMessage: z.string().trim().max(2000).optional().default(""),
  consentToContact: z.boolean().refine((v) => v === true, {
    message: "Please confirm consent to be contacted.",
  }),
  honeypot: z.string().max(0).optional().default(""),
});
