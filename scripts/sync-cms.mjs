import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const env = fs.readFileSync(".env.local", "utf8");
const uri = env.match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

async function run() {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  await db.collection("portfolioProfiles").updateMany(
    {},
    {
      $set: {
        location: "Nepal",
        "socialLinks.phone": "+977 9824718666",
        "socialLinks.email": "Shrestha.finance2082@gmail.com",
      },
    }
  );

  for (const col of ["projects", "experiences", "education", "technologies", "services"]) {
    const r = await db.collection(col).updateMany(
      { showOnWebsite: { $exists: false } },
      { $set: { showOnWebsite: true, published: true } }
    );
    console.log(`  [=] ${col}: updated ${r.modifiedCount} records`);
  }

  console.log("MongoDB profile contact info & showOnWebsite flags synced safely.");
}

run()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
