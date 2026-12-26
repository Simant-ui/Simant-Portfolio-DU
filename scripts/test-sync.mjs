import mongoose from "mongoose";
import fs from "node:fs";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const uri = fs.readFileSync(".env.local", "utf8").match(/^MONGODB_URI=(.+)$/m)?.[1]?.trim();

const visibleFilter = { published: { $ne: false }, showOnWebsite: { $ne: false } };

async function run() {
  await mongoose.connect(uri);
  const col = mongoose.connection.db.collection("projects");
  const slug = "__e2e_sync_test__";

  // Cleanup any leftover
  await col.deleteOne({ slug });

  // 1. Insert hidden project
  await col.insertOne({ slug, title: "E2E Hidden Test", url: "https://example.com", published: true, showOnWebsite: false });
  const hiddenCheck = await col.findOne({ slug, ...visibleFilter });
  if (hiddenCheck) throw new Error("FAIL: hidden project returned by public query!");
  console.log("PASS 1: showOnWebsite=false is EXCLUDED from public query.");

  // 2. Toggle ON
  await col.updateOne({ slug }, { $set: { showOnWebsite: true } });
  const visibleCheck = await col.findOne({ slug, ...visibleFilter });
  if (!visibleCheck) throw new Error("FAIL: visible project NOT returned by public query!");
  console.log("PASS 2: showOnWebsite=true is RETURNED by public query.");

  // 3. Unpublish
  await col.updateOne({ slug }, { $set: { published: false } });
  const unpubCheck = await col.findOne({ slug, ...visibleFilter });
  if (unpubCheck) throw new Error("FAIL: unpublished project returned by public query!");
  console.log("PASS 3: published=false is EXCLUDED from public query.");

  // 4. Clean up
  await col.deleteOne({ slug });
  console.log("PASS 4: Test record cleaned up. Live count:", await col.countDocuments(visibleFilter));
}

run()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => mongoose.disconnect());
