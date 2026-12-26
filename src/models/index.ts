import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user", index: true },
  },
  { timestamps: true, collection: "users" }
);

const PortfolioProfileSchema = new Schema(
  {
    fullName: { type: String, required: true, default: "Simant Shrestha" },
    brandName: { type: String, default: "SIMANT." },
    location: { type: String, default: "Nepal" },
    status: { type: String, default: "Student & Working Professional" },
    company: { type: String, default: "API IT Solution" },
    companyUrl: { type: String, default: "https://apitsolution.com.np/" },
    primaryTagline: { type: String, default: "Building the Future. Beyond Boundaries." },
    secondaryTagline: { type: String, default: "Where Technology, Creativity & Business Meet." },
    intro: { type: String, default: "" },
    quote: { type: String, default: "Learn continuously. Build meaningfully. Grow consistently." },
    profileImageUrl: { type: String, default: "" },
    personalCvUrl: { type: String, default: "" },
    socialLinks: {
      phone: { type: String, default: "+977 9824718666" },
      email: { type: String, default: "Shrestha.finance2082@gmail.com" },
      whatsapp: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
    },
  },
  { timestamps: true, collection: "portfolioProfiles" }
);

const ProjectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    index: { type: String, default: "01" },
    title: { type: String, required: true },
    category: { type: String, required: true },
    url: { type: String, required: true },
    domain: { type: String, required: true },
    shortDescription: { type: String, required: true },
    overview: { type: String, default: "" },
    objectives: [{ type: String }],
    designApproach: { type: String, default: "" },
    developmentProcess: { type: String, default: "" },
    contribution: { type: String, default: "" },
    features: [{ type: String }],
    technologies: [{ type: String }],
    imageUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    showOnWebsite: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: "projects" }
);

const SkillSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },
    tags: [{ type: String }],
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "skills" }
);

const TechnologySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    confirmed: { type: Boolean, default: true },
    showOnWebsite: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "technologies" }
);

const ExperienceSchema = new Schema(
  {
    company: { type: String, required: true },
    companyUrl: { type: String, default: "" },
    jobTitle: { type: String, default: "" },
    employmentDates: { type: String, default: "" },
    location: { type: String, default: "Nepal" },
    status: { type: String, default: "Currently Working" },
    responsibilities: [{ type: String }],
    achievements: [{ type: String }],
    logoUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    showOnWebsite: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: "experiences" }
);

const EducationSchema = new Schema(
  {
    institution: { type: String, required: true },
    degree: { type: String, default: "" },
    fieldOfStudy: { type: String, default: "" },
    academicDates: { type: String, default: "" },
    currentlyStudying: { type: Boolean, default: true },
    achievements: [{ type: String }],
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    showOnWebsite: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: "education" }
);

const ServiceSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: "Cpu" },
    details: { type: String, default: "" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    showOnWebsite: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: "services" }
);

const ResumeSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    documentName: { type: String, required: true, trim: true, maxlength: 120 },
    documentType: { type: String, default: "professional-resume" },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "resumes" }
);
ResumeSchema.index({ userId: 1, updatedAt: -1 });

const ResumeTemplateSchema = new Schema(
  {
    templateId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: "" },
    atsFriendly: { type: Boolean, default: true },
    defaultAccent: { type: String, default: "#7C3AED" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "resumeTemplates" }
);

const CoverLetterSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "coverLetters" }
);
CoverLetterSchema.index({ userId: 1, updatedAt: -1 });

const ContactMessageSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    service: { type: String, trim: true, maxlength: 120, default: "" },
    budget: { type: String, trim: true, maxlength: 80, default: "" },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: { type: String, enum: ["new", "read", "replied"], default: "new", index: true },
  },
  { timestamps: true, collection: "contactMessages" }
);

const AiUsageSchema = new Schema(
  {
    action: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    model: { type: String, default: "" },
    success: { type: Boolean, default: true },
    tokensUsed: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "aiUsage" }
);

const AnalyticsEventSchema = new Schema(
  {
    event: {
      type: String,
      enum: ["visit", "resume_created", "pdf_downloaded", "cover_letter_created"],
      required: true,
      index: true,
    },
    path: { type: String, default: "/" },
  },
  { timestamps: true, collection: "analytics" }
);

const SettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "settings" }
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getOrCreateModel(name: string, schema: Schema): mongoose.Model<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mongoose.models[name] as mongoose.Model<any>) || mongoose.model(name, schema);
}

export const UserModel = getOrCreateModel("User", UserSchema);
export const PortfolioProfileModel = getOrCreateModel("PortfolioProfile", PortfolioProfileSchema);
export const ProjectModel = getOrCreateModel("Project", ProjectSchema);
export const SkillModel = getOrCreateModel("Skill", SkillSchema);
export const TechnologyModel = getOrCreateModel("Technology", TechnologySchema);
export const ExperienceModel = getOrCreateModel("Experience", ExperienceSchema);
export const EducationModel = getOrCreateModel("Education", EducationSchema);
export const ServiceModel = getOrCreateModel("Service", ServiceSchema);
export const ResumeModel = getOrCreateModel("Resume", ResumeSchema);
export const ResumeTemplateModel = getOrCreateModel("ResumeTemplate", ResumeTemplateSchema);
export const CoverLetterModel = getOrCreateModel("CoverLetter", CoverLetterSchema);
export const ContactMessageModel = getOrCreateModel("ContactMessage", ContactMessageSchema);
export const AiUsageModel = getOrCreateModel("AiUsage", AiUsageSchema);
export const AnalyticsModel = getOrCreateModel("Analytics", AnalyticsEventSchema);
export const SettingModel = getOrCreateModel("Setting", SettingSchema);
