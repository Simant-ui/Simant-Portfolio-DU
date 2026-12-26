import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const uri = fs.readFileSync(".env.local", "utf8").match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

async function run() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

  for (const name of ["visitors", "visitorSessions", "pageViews", "visitorEvents"]) {
    if (!existing.has(name)) {
      await db.createCollection(name);
      console.log(`  [+] Created collection: ${name}`);
    } else {
      console.log(`  [=] Collection exists:  ${name}`);
    }
  }

  await db.collection("visitors").createIndex({ visitorId: 1 }, { unique: true });
  await db.collection("visitorSessions").createIndex({ sessionId: 1 }, { unique: true });
  await db.collection("visitorSessions").createIndex({ lastActiveAt: -1 });
  await db.collection("pageViews").createIndex({ viewedAt: -1 });
  await db.collection("visitorEvents").createIndex({ occurredAt: -1 });
  console.log("Client Views analytics collections & indexes ready.");
}

run()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
