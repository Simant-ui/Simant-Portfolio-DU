import mongoose, { Schema } from "mongoose";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getOrCreate(name: string, schema: Schema): mongoose.Model<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mongoose.models[name] as mongoose.Model<any>) || mongoose.model(name, schema);
}

const AttachmentSchema = new Schema(
  {
    name: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
    size: { type: Number, default: 0 },
    storageKey: { type: String, default: "" },
  },
  { _id: false }
);

const BaseSubmissionFields = {
  referenceId: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, required: true, trim: true, maxlength: 140 },
  email: { type: String, required: true, trim: true, lowercase: true, index: true },
  phone: { type: String, trim: true, maxlength: 40, default: "" },
  whatsapp: { type: String, trim: true, maxlength: 40, default: "" },
  city: { type: String, trim: true, maxlength: 80, default: "" },
  country: { type: String, trim: true, maxlength: 80, default: "Nepal" },
  preferredContact: {
    type: String,
    enum: ["Email", "Phone", "WhatsApp", "Online Meeting"],
    default: "Email",
  },
  priority: {
    type: String,
    enum: ["Low", "Normal", "High", "Urgent"],
    default: "Normal",
    index: true,
  },
  status: {
    type: String,
    enum: [
      "New",
      "Under Review",
      "Contacted",
      "Awaiting Response",
      "Meeting Scheduled",
      "Accepted",
      "Rejected",
      "Archived",
    ],
    default: "New",
    index: true,
  },
  assignedTo: { type: String, default: "Simant Shrestha" },
  isRead: { type: Boolean, default: false, index: true },
  consentToContact: { type: Boolean, required: true, default: true },
  attachments: [AttachmentSchema],
  leadId: { type: Schema.Types.ObjectId, ref: "Lead", default: null },
};

const BusinessIdeaSchema = new Schema(
  {
    ...BaseSubmissionFields,
    linkedin: { type: String, default: "" },
    website: { type: String, default: "" },
    ideaTitle: { type: String, required: true, trim: true, maxlength: 180 },
    startupName: { type: String, default: "" },
    category: { type: String, required: true, index: true },
    shortSummary: { type: String, required: true, maxlength: 600 },
    detailedIdea: { type: String, default: "", maxlength: 6000 },
    problemSolved: { type: String, default: "" },
    proposedSolution: { type: String, default: "" },
    targetCustomers: { type: String, default: "" },
    targetMarket: { type: String, default: "" },
    revenueModel: { type: String, default: "" },
    competitiveAdvantage: { type: String, default: "" },
    businessStage: { type: String, default: "Just an Idea" },
    collaborationTypes: [{ type: String }],
    estimatedBudget: { type: String, default: "Not Decided Yet" },
    expectedTimeline: { type: String, default: "" },
    teamSize: { type: String, default: "" },
    requiredSupport: { type: String, default: "" },
    additionalMessage: { type: String, default: "" },
    aiAnalysis: { type: String, default: "" },
  },
  { timestamps: true, collection: "businessIdeas" }
);
BusinessIdeaSchema.index({ createdAt: -1 });

const ContactInquirySchema = new Schema(
  {
    ...BaseSubmissionFields,
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    category: { type: String, default: "General Inquiry", index: true },
    message: { type: String, required: true, maxlength: 4000 },
  },
  { timestamps: true, collection: "contactInquiries" }
);
ContactInquirySchema.index({ createdAt: -1 });

const ServiceInquirySchema = new Schema(
  {
    ...BaseSubmissionFields,
    companyName: { type: String, default: "" },
    service: { type: String, required: true, index: true },
    projectTitle: { type: String, required: true, maxlength: 180 },
    projectDescription: { type: String, required: true, maxlength: 4000 },
    projectRequirements: { type: String, default: "" },
    estimatedBudget: { type: String, default: "Not Decided Yet" },
    expectedTimeline: { type: String, default: "" },
    additionalMessage: { type: String, default: "" },
  },
  { timestamps: true, collection: "serviceInquiries" }
);
ServiceInquirySchema.index({ createdAt: -1 });

const PartnershipRequestSchema = new Schema(
  {
    ...BaseSubmissionFields,
    companyName: { type: String, required: true, maxlength: 140 },
    website: { type: String, default: "" },
    partnershipType: { type: String, required: true, index: true },
    businessBackground: { type: String, default: "" },
    proposedPartnership: { type: String, required: true, maxlength: 4000 },
    expectedContribution: { type: String, default: "" },
    requiredSupport: { type: String, default: "" },
    expectedTimeline: { type: String, default: "" },
    additionalMessage: { type: String, default: "" },
  },
  { timestamps: true, collection: "partnershipRequests" }
);
PartnershipRequestSchema.index({ createdAt: -1 });

const MeetingRequestSchema = new Schema(
  {
    ...BaseSubmissionFields,
    meetingPurpose: { type: String, required: true, maxlength: 300 },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    timeZone: { type: String, default: "Asia/Kathmandu" },
    meetingType: {
      type: String,
      enum: ["Phone Call", "Online Meeting", "In-person Meeting", "WhatsApp Discussion"],
      default: "Online Meeting",
    },
    additionalMessage: { type: String, default: "" },
    proposedAlternative: { type: String, default: "" },
  },
  { timestamps: true, collection: "meetingRequests" }
);
MeetingRequestSchema.index({ createdAt: -1 });

const LeadSchema = new Schema(
  {
    leadCode: { type: String, required: true, unique: true, index: true },
    contactName: { type: String, required: true, trim: true },
    companyName: { type: String, default: "" },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    leadSource: { type: String, default: "Manual" },
    relatedType: { type: String, default: "" },
    relatedReferenceId: { type: String, default: "", index: true },
    interestedService: { type: String, default: "" },
    businessCategory: { type: String, default: "" },
    title: { type: String, default: "" },
    estimatedValue: { type: String, default: "" },
    priority: {
      type: String,
      enum: ["Low", "Normal", "High", "Urgent"],
      default: "Normal",
      index: true,
    },
    stage: {
      type: String,
      enum: [
        "New",
        "Under Review",
        "Contacted",
        "Interested",
        "Meeting Scheduled",
        "Proposal Discussion",
        "Negotiation",
        "Accepted",
        "Active Collaboration",
        "Completed",
        "Rejected",
        "Archived",
      ],
      default: "New",
      index: true,
    },
    assignedTo: { type: String, default: "Simant Shrestha" },
    followUpDate: { type: String, default: "" },
  },
  { timestamps: true, collection: "leads" }
);

const FollowUpSchema = new Schema(
  {
    relatedType: { type: String, required: true },
    relatedId: { type: String, default: "" },
    referenceId: { type: String, default: "" },
    contactName: { type: String, required: true },
    followUpDate: { type: String, required: true, index: true },
    followUpTime: { type: String, default: "10:00" },
    contactMethod: { type: String, default: "Email" },
    reminder: { type: Boolean, default: true },
    assignedTo: { type: String, default: "Simant Shrestha" },
    notes: { type: String, default: "" },
    completed: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: "followUps" }
);

const NotificationSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    type: {
      type: String,
      enum: ["idea", "contact", "service", "partnership", "meeting", "followup", "system"],
      default: "system",
    },
    referenceId: { type: String, default: "" },
    href: { type: String, default: "/admin/submissions" },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: "notifications" }
);

const CommunicationLogSchema = new Schema(
  {
    referenceId: { type: String, required: true, index: true },
    submissionType: { type: String, required: true },
    channel: {
      type: String,
      enum: ["Email Sent", "WhatsApp Contact Attempt", "Phone Call", "Meeting", "Follow-up", "Other"],
      required: true,
    },
    outcome: { type: String, default: "" },
    adminName: { type: String, default: "Simant Shrestha" },
  },
  { timestamps: true, collection: "communicationLogs" }
);

const AdminNoteSchema = new Schema(
  {
    referenceId: { type: String, required: true, index: true },
    submissionType: { type: String, required: true },
    content: { type: String, required: true, maxlength: 4000 },
    adminName: { type: String, default: "Simant Shrestha" },
  },
  { timestamps: true, collection: "adminNotes" }
);

const AuditLogSchema = new Schema(
  {
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, default: "" },
    actor: { type: String, default: "System" },
    details: { type: String, default: "" },
  },
  { timestamps: true, collection: "auditLogs" }
);

const EmailLogSchema = new Schema(
  {
    to: { type: String, required: true },
    subject: { type: String, required: true },
    referenceId: { type: String, default: "" },
    kind: { type: String, enum: ["admin_alert", "visitor_confirm", "manual"], default: "visitor_confirm" },
    status: { type: String, enum: ["sent", "skipped_unconfigured", "failed"], default: "skipped_unconfigured" },
    error: { type: String, default: "" },
  },
  { timestamps: true, collection: "emailLogs" }
);

export const BusinessIdeaModel = getOrCreate("BusinessIdea", BusinessIdeaSchema);
export const ContactInquiryModel = getOrCreate("ContactInquiry", ContactInquirySchema);
export const ServiceInquiryModel = getOrCreate("ServiceInquiry", ServiceInquirySchema);
export const PartnershipRequestModel = getOrCreate("PartnershipRequest", PartnershipRequestSchema);
export const MeetingRequestModel = getOrCreate("MeetingRequest", MeetingRequestSchema);
export const LeadModel = getOrCreate("Lead", LeadSchema);
export const FollowUpModel = getOrCreate("FollowUp", FollowUpSchema);
export const NotificationModel = getOrCreate("Notification", NotificationSchema);
export const CommunicationLogModel = getOrCreate("CommunicationLog", CommunicationLogSchema);
export const AdminNoteModel = getOrCreate("AdminNote", AdminNoteSchema);
export const AuditLogModel = getOrCreate("AuditLog", AuditLogSchema);
export const EmailLogModel = getOrCreate("EmailLog", EmailLogSchema);
