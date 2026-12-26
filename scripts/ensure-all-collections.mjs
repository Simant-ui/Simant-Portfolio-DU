import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const uri = fs.readFileSync(".env.local", "utf8").match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

const ALL_COLLECTIONS = [
  // Core & Auth
  "users",
  "settings",
  // Portfolio & Dynamic CMS
  "portfolioProfiles",
  "projects",
  "skills",
  "technologies",
  "experiences",
  "education",
  "services",
  "certificates",
  "achievements",
  "socialLinks",
  // AI Career Studio
  "resumes",
  "resumeTemplates",
  "customResumeTemplates",
  "coverLetters",
  "aiUsage",
  // Business Collaboration Hub & CRM
  "businessIdeas",
  "contactMessages",
  "contactInquiries",
  "serviceInquiries",
  "partnershipRequests",
  "meetingRequests",
  "leads",
  "followUps",
  "notifications",
  "communicationLogs",
  "adminNotes",
  "auditLogs",
  "emailLogs",
  "emailTemplates",
  // Client Views & Analytics
  "analytics",
  "visitors",
  "visitorSessions",
  "pageViews",
  "visitorEvents",
];

async function run() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 12000 });
  const db = mongoose.connection.db;
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

  let created = 0;
  for (const name of ALL_COLLECTIONS) {
    if (!existing.has(name)) {
      await db.createCollection(name);
      console.log(`  [+] Created: ${name}`);
      created++;
    } else {
      console.log(`  [=] Exists:  ${name}`);
    }
  }

  // Ensure all key indexes safely
  const safeIndex = async (col, spec, opts = {}) => {
    try {
      await db.collection(col).createIndex(spec, opts);
    } catch {
      // ignore if already exists with equivalent options
    }
  };

  await safeIndex("users", { email: 1 }, { unique: true });
  await safeIndex("settings", { key: 1 }, { unique: true });
  await safeIndex("projects", { slug: 1 }, { unique: true });
  await safeIndex("technologies", { name: 1 }, { unique: true });
  await safeIndex("resumeTemplates", { templateId: 1 }, { unique: true });
  await safeIndex("businessIdeas", { referenceId: 1 }, { unique: true });
  await safeIndex("contactInquiries", { referenceId: 1 }, { unique: true });
  await safeIndex("serviceInquiries", { referenceId: 1 }, { unique: true });
  await safeIndex("partnershipRequests", { referenceId: 1 }, { unique: true });
  await safeIndex("meetingRequests", { referenceId: 1 }, { unique: true });
  await safeIndex("leads", { leadCode: 1 }, { unique: true });
  await safeIndex("visitors", { visitorId: 1 }, { unique: true });
  await safeIndex("visitorSessions", { sessionId: 1 }, { unique: true });
  await safeIndex("visitorSessions", { lastActiveAt: -1 });
  await safeIndex("pageViews", { viewedAt: -1 });
  await safeIndex("visitorEvents", { occurredAt: -1 });
  await safeIndex("notifications", { isRead: 1, createdAt: -1 });
  await safeIndex("followUps", { followUpDate: 1, completed: 1 });
  await safeIndex("auditLogs", { entityId: 1, createdAt: -1 });
  await safeIndex("emailLogs", { referenceId: 1, createdAt: -1 });

  console.log(`\nDone! Created ${created} new collections. Total verified collections: ${(await db.listCollections().toArray()).length}`);
}

run()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
