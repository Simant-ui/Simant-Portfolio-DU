import mongoose, { Schema } from "mongoose";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getOrCreate(name: string, schema: Schema): mongoose.Model<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mongoose.models[name] as mongoose.Model<any>) || mongoose.model(name, schema);
}

const ProblemSubmissionSchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, trim: true, maxlength: 140, default: "Anonymous" },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    whatsapp: { type: String, trim: true, maxlength: 40, default: "" },
    category: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 6000 },
    duration: { type: String, default: "" },
    alreadyTried: { type: String, default: "" },
    expectedSupport: { type: String, default: "" },
    preferredContact: {
      type: String,
      enum: ["Email", "Phone", "WhatsApp", "Online Meeting"],
      default: "Email",
    },
    consentToContact: { type: Boolean, required: true, default: true },
    aiConsent: { type: Boolean, default: false },
    urgentSafetyFlag: { type: Boolean, default: false, index: true },
    priority: {
      type: String,
      enum: ["Low", "Normal", "High", "Urgent Review"],
      default: "Normal",
      index: true,
    },
    status: {
      type: String,
      enum: [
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
      ],
      default: "New",
      index: true,
    },
    assignedTo: { type: String, default: "Simant Shrestha" },
    isRead: { type: Boolean, default: false, index: true },
    resolvedConfirmedByUser: { type: Boolean, default: false },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "problemSubmissions" }
);
ProblemSubmissionSchema.index({ createdAt: -1 });

const ProblemCategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "problemCategories" }
);

const ProblemResponseSchema = new Schema(
  {
    referenceId: { type: String, required: true, index: true },
    channel: { type: String, enum: ["Email", "Note", "AI Draft", "Call", "WhatsApp"], default: "Note" },
    subject: { type: String, default: "" },
    content: { type: String, required: true, maxlength: 8000 },
    isPrivateNote: { type: Boolean, default: false },
    sentStatus: { type: String, enum: ["saved", "sent", "failed"], default: "saved" },
    adminName: { type: String, default: "Simant Shrestha" },
  },
  { timestamps: true, collection: "problemResponses" }
);

const ProblemActivityLogSchema = new Schema(
  {
    referenceId: { type: String, required: true, index: true },
    action: { type: String, required: true },
    actor: { type: String, default: "System" },
    details: { type: String, default: "" },
  },
  { timestamps: true, collection: "problemActivityLogs" }
);

const ProblemFollowUpSchema = new Schema(
  {
    referenceId: { type: String, required: true, index: true },
    contactName: { type: String, default: "Anonymous" },
    followUpDate: { type: String, required: true, index: true },
    followUpTime: { type: String, default: "10:00" },
    contactMethod: { type: String, default: "Email" },
    notes: { type: String, default: "" },
    completed: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: "problemFollowUps" }
);

const EmailOutboxSchema = new Schema(
  {
    to: { type: String, required: true },
    subject: { type: String, required: true },
    text: { type: String, default: "" },
    referenceId: { type: String, default: "", index: true },
    status: { type: String, enum: ["queued", "sent", "failed"], default: "queued", index: true },
    error: { type: String, default: "" },
  },
  { timestamps: true, collection: "emailOutbox" }
);

export const ProblemSubmissionModel = getOrCreate("ProblemSubmission", ProblemSubmissionSchema);
export const ProblemCategoryModel = getOrCreate("ProblemCategory", ProblemCategorySchema);
export const ProblemResponseModel = getOrCreate("ProblemResponse", ProblemResponseSchema);
export const ProblemActivityLogModel = getOrCreate("ProblemActivityLog", ProblemActivityLogSchema);
export const ProblemFollowUpModel = getOrCreate("ProblemFollowUp", ProblemFollowUpSchema);
export const EmailOutboxModel = getOrCreate("EmailOutbox", EmailOutboxSchema);
