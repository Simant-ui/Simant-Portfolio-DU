import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const uri = fs.readFileSync(".env.local", "utf8").match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

const COLLECTIONS = [
  "problemSubmissions",
  "problemCategories",
  "problemResponses",
  "problemActivityLogs",
  "problemFollowUps",
  "emailOutbox",
];

const CATEGORIES = [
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
];

async function run() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 12000 });
  const db = mongoose.connection.db;
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

  for (const name of COLLECTIONS) {
    if (!existing.has(name)) {
      await db.createCollection(name);
      console.log(`  [+] Created: ${name}`);
    } else {
      console.log(`  [=] Exists:  ${name}`);
    }
  }

  await db.collection("problemSubmissions").createIndex({ referenceId: 1 }, { unique: true });
  await db.collection("problemCategories").createIndex({ name: 1 }, { unique: true });
  await db.collection("problemResponses").createIndex({ referenceId: 1, createdAt: -1 });
  await db.collection("problemActivityLogs").createIndex({ referenceId: 1, createdAt: -1 });
  await db.collection("problemFollowUps").createIndex({ followUpDate: 1, completed: 1 });
  await db.collection("emailOutbox").createIndex({ status: 1, createdAt: -1 });

  const now = new Date();
  for (let i = 0; i < CATEGORIES.length; i++) {
    await db.collection("problemCategories").updateOne(
      { name: CATEGORIES[i] },
      { $setOnInsert: { name: CATEGORIES[i], enabled: true, order: i + 1, createdAt: now }, $set: { updatedAt: now } },
      { upsert: true }
    );
  }

  console.log("All 6 Problem Solving collections & 13 categories ready.");
}

run()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
