import mongoose from "mongoose";
import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

const CRM_COLLECTIONS = [
  "businessIdeas",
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
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 12000 });
  const db = mongoose.connection.db;
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

  for (const name of CRM_COLLECTIONS) {
    if (!existing.has(name)) {
      await db.createCollection(name);
      console.log(`  [+] Created collection: ${name}`);
    } else {
      console.log(`  [=] Collection exists:  ${name}`);
    }
  }

  await db.collection("businessIdeas").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("contactInquiries").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("serviceInquiries").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("partnershipRequests").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("meetingRequests").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("leads").createIndex({ leadCode: 1 }, { unique: true });
  await db.collection("leads").createIndex({ relatedReferenceId: 1 });
  await db.collection("followUps").createIndex({ followUpDate: 1, completed: 1 });
  await db.collection("notifications").createIndex({ isRead: 1, createdAt: -1 });
  await db.collection("adminNotes").createIndex({ referenceId: 1, createdAt: -1 });
  await db.collection("communicationLogs").createIndex({ referenceId: 1, createdAt: -1 });
  await db.collection("auditLogs").createIndex({ entityId: 1, createdAt: -1 });
  await db.collection("emailLogs").createIndex({ referenceId: 1, createdAt: -1 });

  console.log("All 12 CRM collections and indexes ensured safely (existing data untouched).");
}

run()
  .catch((err) => {
    console.error("CRM DB init failed:", err);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
