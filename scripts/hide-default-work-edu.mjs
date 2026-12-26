import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const uri = fs.readFileSync(".env.local", "utf8").match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

async function run() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const expRes = await db.collection("experiences").updateMany({}, { $set: { showOnWebsite: false } });
  const eduRes = await db.collection("education").updateMany({}, { $set: { showOnWebsite: false } });
  const profRes = await db.collection("portfolioProfiles").updateMany(
    {},
    {
      $set: {
        status: "",
        company: "",
        companyUrl: "",
        intro:
          "I’m Simant Shrestha, a multidisciplinary technology and business professional combining software development, digital creativity, marketing, sales, and financial knowledge to build meaningful digital solutions and create real-world value.",
      },
    }
  );

  await db.collection("settings").updateOne(
    { key: "contentVersion" },
    { $inc: { "value.version": 1 }, $set: { "value.updatedAt": new Date().toISOString() } },
    { upsert: true }
  );

  console.log(`Hidden experiences: ${expRes.modifiedCount} (retained in MongoDB)`);
  console.log(`Hidden education: ${eduRes.modifiedCount} (retained in MongoDB)`);
  console.log(`Updated profiles: ${profRes.modifiedCount}`);
}

run()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
