import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Lightweight .env.local loader
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const uri = process.env.MONGODB_URI;
const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;

if (!uri) {
  console.error("Error: MONGODB_URI is not set in .env.local.");
  process.exit(1);
}
if (!email || !password) {
  console.error("Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local.");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true, collection: "users" }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

try {
  await mongoose.connect(uri);
  const passwordHash = await bcrypt.hash(password, 12);
  await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name: "Simant Shrestha",
        email,
        passwordHash,
        role: "admin",
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Admin user ensured for ${email}`);
} catch (err) {
  console.error("Seed failed:", err);
  process.exit(1);
} finally {
  await mongoose.disconnect();
}
