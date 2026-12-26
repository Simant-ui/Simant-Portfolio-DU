import mongoose, { Schema } from "mongoose";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getOrCreate(name: string, schema: Schema): mongoose.Model<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mongoose.models[name] as mongoose.Model<any>) || mongoose.model(name, schema);
}

const VisitorSchema = new Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    country: { type: String, default: "Unknown" },
    region: { type: String, default: "Unknown" },
    city: { type: String, default: "Unknown" },
    lat: { type: Number, default: null },
    lon: { type: Number, default: null },
    isp: { type: String, default: "Unknown" },
    maskedIp: { type: String, default: "" },
    deviceType: { type: String, default: "Desktop" },
    browser: { type: String, default: "Unknown" },
    os: { type: String, default: "Unknown" },
    firstVisit: { type: Date, default: Date.now },
    lastVisit: { type: Date, default: Date.now, index: true },
    totalVisits: { type: Number, default: 1 },
    totalPageViews: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "visitors" }
);

const VisitorSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    visitorId: { type: String, required: true, index: true },
    currentPage: { type: String, default: "/" },
    visitedPages: [{ type: String }],
    trafficSource: { type: String, default: "Direct" },
    deviceType: { type: String, default: "Desktop" },
    browser: { type: String, default: "Unknown" },
    os: { type: String, default: "Unknown" },
    country: { type: String, default: "Unknown" },
    region: { type: String, default: "Unknown" },
    city: { type: String, default: "Unknown" },
    lat: { type: Number, default: null },
    lon: { type: Number, default: null },
    isp: { type: String, default: "Unknown" },
    maskedIp: { type: String, default: "" },
    startedAt: { type: Date, default: Date.now, index: true },
    lastActiveAt: { type: Date, default: Date.now, index: true },
    durationSeconds: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "visitorSessions" }
);

const PageViewSchema = new Schema(
  {
    visitorId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    referrer: { type: String, default: "" },
    viewedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true, collection: "pageViews" }
);

const VisitorEventSchema = new Schema(
  {
    visitorId: { type: String, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    event: { type: String, required: true, index: true },
    path: { type: String, default: "/" },
    occurredAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true, collection: "visitorEvents" }
);

export const VisitorModel = getOrCreate("Visitor", VisitorSchema);
export const VisitorSessionModel = getOrCreate("VisitorSession", VisitorSessionSchema);
export const PageViewModel = getOrCreate("PageView", PageViewSchema);
export const VisitorEventModel = getOrCreate("VisitorEvent", VisitorEventSchema);
