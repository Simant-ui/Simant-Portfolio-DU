import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";

// Ensure SRV lookups work on Windows networks whose default DNS blocks SRV queries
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
const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const adminPassword = process.env.ADMIN_PASSWORD;

if (!uri) {
  console.error("MONGODB_URI is not set in .env.local");
  process.exit(1);
}

const COLLECTIONS = [
  "users",
  "portfolioProfiles",
  "projects",
  "skills",
  "technologies",
  "experiences",
  "education",
  "services",
  "resumes",
  "resumeTemplates",
  "coverLetters",
  "contactMessages",
  "aiUsage",
  "analytics",
  "settings",
];

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 12000 });
  const db = mongoose.connection.db;
  console.log(`Connected to database: ${db.databaseName}`);

  // 1. Explicitly create all 15 collections if missing
  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));
  for (const name of COLLECTIONS) {
    if (!existing.has(name)) {
      await db.createCollection(name);
      console.log(`  [+] Created collection: ${name}`);
    } else {
      console.log(`  [=] Collection exists:  ${name}`);
    }
  }

  // 2. Ensure core indexes
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("projects").createIndex({ slug: 1 }, { unique: true });
  await db.collection("technologies").createIndex({ name: 1 }, { unique: true });
  await db.collection("resumeTemplates").createIndex({ templateId: 1 }, { unique: true });
  await db.collection("resumes").createIndex({ userId: 1, updatedAt: -1 });
  await db.collection("coverLetters").createIndex({ userId: 1, updatedAt: -1 });
  await db.collection("contactMessages").createIndex({ status: 1, createdAt: -1 });
  await db.collection("settings").createIndex({ key: 1 }, { unique: true });
  await db.collection("analytics").createIndex({ event: 1, createdAt: -1 });
  await db.collection("aiUsage").createIndex({ action: 1, createdAt: -1 });
  console.log("Indexes ensured.");

  const now = new Date();

  // 3. Seed Admin User
  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await db.collection("users").updateOne(
      { email: adminEmail },
      {
        $set: {
          name: "Simant Shrestha",
          email: adminEmail,
          passwordHash,
          role: "admin",
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );
    console.log(`Admin user ready: ${adminEmail}`);
  }

  // 4. Seed Portfolio Profile (only if empty)
  const profileCount = await db.collection("portfolioProfiles").countDocuments();
  if (profileCount === 0) {
    await db.collection("portfolioProfiles").insertOne({
      fullName: "Simant Shrestha",
      brandName: "SIMANT.",
      location: "Nepal",
      status: "Student & Working Professional",
      company: "API IT Solution",
      companyUrl: "https://apitsolution.com.np/",
      primaryTagline: "Building the Future. Beyond Boundaries.",
      secondaryTagline: "Where Technology, Creativity & Business Meet.",
      intro:
        "I’m Simant Shrestha, a multidisciplinary technology and business professional currently studying and working at API IT Solution. I combine software development, digital creativity, marketing, sales, and financial knowledge to build meaningful digital solutions and create real-world value.",
      quote: "Learn continuously. Build meaningfully. Grow consistently.",
      profileImageUrl: "",
      personalCvUrl: "",
      socialLinks: {
        email: "",
        whatsapp: "",
        linkedin: "",
        github: "",
        facebook: "",
        instagram: "",
      },
      createdAt: now,
      updatedAt: now,
    });
    console.log("Seeded portfolioProfiles.");
  }

  // 5. Seed Real Projects
  const projects = [
    {
      slug: "daisy-hubb",
      index: "01",
      title: "Daisy Hubb",
      category: "Web Platform & Digital Experience",
      url: "https://daisyhubb.com/",
      domain: "daisyhubb.com",
      shortDescription:
        "A modern digital storefront and brand presence designed to present products clearly and deliver a smooth browsing experience across desktop and mobile devices.",
      overview:
        "Daisy Hubb is a live web platform created to establish a clear, modern digital identity and seamless online browsing experience for visitors.",
      objectives: [
        "Present the brand and offerings with clarity and visual consistency.",
        "Ensure fast, responsive access across mobile, tablet, and desktop screens.",
        "Provide an intuitive navigation structure that supports customer discovery.",
      ],
      designApproach:
        "Focused on clean visual hierarchy, balanced whitespace, and approachable typography.",
      developmentProcess:
        "Built with responsive web standards and structured layout sections.",
      contribution:
        "Contributed to digital platform development, responsive layout implementation, and live web presentation.",
      features: [
        "Responsive desktop and mobile layout",
        "Clear product and brand presentation",
        "Streamlined user navigation",
        "Live web deployment",
      ],
      technologies: [],
      order: 1,
      published: true,
    },
    {
      slug: "us-garment-industry",
      index: "02",
      title: "US Garment Industry",
      category: "Business Website & Corporate Presence",
      url: "https://usgarmentindustry.com/",
      domain: "usgarmentindustry.com",
      shortDescription:
        "A professional business website representing US Garment Industry online, showcasing corporate identity, offerings, and accessible contact pathways.",
      overview:
        "US Garment Industry is a live corporate website built to strengthen digital visibility and present the company's garment business professionally online.",
      objectives: [
        "Establish a credible, professional web presence for the garment business.",
        "Organize company information and offerings clearly.",
        "Deliver consistent performance across all major screen sizes.",
      ],
      designApproach:
        "Structured corporate editorial design with straightforward readability.",
      developmentProcess:
        "Engineered for stability, mobile usability, and clean semantic structure.",
      contribution:
        "Contributed to website creation, information architecture, and responsive frontend execution.",
      features: [
        "Corporate brand presentation",
        "Structured business information sections",
        "Mobile-friendly browsing experience",
        "Direct inquiry pathway",
      ],
      technologies: [],
      order: 2,
      published: true,
    },
    {
      slug: "kds-readymade-udhyog",
      index: "03",
      title: "KDS Readymade Udhyog",
      category: "Industry Website & Product Showcase",
      url: "https://www.kdsreadymadeudhyog.com.np/",
      domain: "kdsreadymadeudhyog.com.np",
      shortDescription:
        "An official digital showcase for KDS Readymade Udhyog in Nepal, connecting the manufacturing brand with online visitors through a structured web experience.",
      overview:
        "KDS Readymade Udhyog is a live Nepalese industry website designed to give the readymade garment enterprise an accessible and trustworthy online presence.",
      objectives: [
        "Build an authoritative online home under the official .com.np domain.",
        "Highlight the enterprise clearly for local and regional customers.",
        "Support easy navigation on both mobile networks and desktop computers.",
      ],
      designApproach:
        "Practical, modern industrial branding with clean content blocks.",
      developmentProcess:
        "Delivered with responsive design principles and cross-browser compatibility.",
      contribution:
        "Contributed to web design, development implementation, and live site launch.",
      features: [
        "Official .com.np business presence",
        "Responsive product and company showcase",
        "Accessible navigation structure",
        "Cross-device compatibility",
      ],
      technologies: [],
      order: 3,
      published: true,
    },
  ];
  for (const proj of projects) {
    await db.collection("projects").updateOne(
      { slug: proj.slug },
      { $set: { ...proj, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
  }
  console.log("Seeded projects (3).");

  // 6. Seed Technologies
  const techs = [
    ["HTML", "Frontend"],
    ["CSS", "Frontend"],
    ["JavaScript", "Language"],
    ["TypeScript", "Language"],
    ["React", "Frontend"],
    ["Next.js", "Framework"],
    ["Tailwind CSS", "Styling"],
    ["Node.js", "Backend"],
    ["MongoDB", "Database"],
    ["APIs", "Integration"],
    ["GitHub", "Workflow"],
    ["Cloud Technologies", "Infrastructure"],
  ];
  for (let i = 0; i < techs.length; i++) {
    const [name, category] = techs[i];
    await db.collection("technologies").updateOne(
      { name },
      {
        $set: { name, category, confirmed: true, order: i + 1, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );
  }
  console.log("Seeded technologies (12).");

  // 7. Seed Current Experience (API IT Solution)
  if ((await db.collection("experiences").countDocuments()) === 0) {
    await db.collection("experiences").insertOne({
      company: "API IT Solution",
      companyUrl: "https://apitsolution.com.np/",
      jobTitle: "",
      employmentDates: "",
      location: "Nepal",
      status: "Currently Working",
      responsibilities: [],
      achievements: [],
      logoUrl: "",
      order: 1,
      published: true,
      createdAt: now,
      updatedAt: now,
    });
    console.log("Seeded experiences (1).");
  }

  // 8. Seed Services
  if ((await db.collection("services").countDocuments()) === 0) {
    const services = [
      { title: "Custom Software Development", description: "Tailored software systems designed around your workflow, goals, and operational needs.", icon: "Cpu" },
      { title: "Website Development", description: "Fast, responsive, modern websites that communicate your brand with clarity and authority.", icon: "Layout" },
      { title: "Mobile App Development", description: "User-focused mobile experiences engineered for reliability and smooth interaction.", icon: "Smartphone" },
      { title: "E-commerce Development", description: "Modern online stores built to showcase products and streamline customer journeys.", icon: "ShoppingBag" },
      { title: "Business Automation", description: "Streamlining repetitive business processes with smart digital tools and integrations.", icon: "Workflow" },
      { title: "Digital Marketing", description: "Strategic campaigns and digital presence planning to strengthen brand visibility.", icon: "Megaphone" },
      { title: "Sales & Business Development", description: "Structured outreach, relationship building, and growth strategy for modern businesses.", icon: "LineChart" },
      { title: "Finance & Accounting Support", description: "Clear financial organization, budgeting perspective, reporting, and analytical support.", icon: "Calculator" },
    ];
    await db.collection("services").insertMany(
      services.map((s, i) => ({ ...s, order: i + 1, published: true, createdAt: now, updatedAt: now }))
    );
    console.log("Seeded services (8).");
  }

  // 9. Seed 12 Resume Templates
  const templates = [
    ["minimal-professional", "Minimal Professional", "Minimal", true, "#0F172A"],
    ["modern-executive", "Modern Executive", "Executive", true, "#7C3AED"],
    ["classic-corporate", "Classic Corporate", "Professional", true, "#1E293B"],
    ["ats-essential", "ATS Essential", "ATS-Friendly", true, "#111827"],
    ["creative-designer", "Creative Designer", "Creative", false, "#8B5CF6"],
    ["software-engineer", "Software Engineer", "Modern", true, "#0891B2"],
    ["student-starter", "Student Starter", "Student", true, "#6D28D9"],
    ["elegant-professional", "Elegant Professional", "Professional", true, "#334155"],
    ["business-leader", "Business Leader", "Executive", true, "#0F172A"],
    ["modern-two-column", "Modern Two-Column", "Modern", false, "#7C3AED"],
    ["academic-cv", "Academic CV", "Minimal", true, "#1F2937"],
    ["premium-monochrome", "Premium Monochrome", "Minimal", true, "#09090B"],
  ];
  for (const [templateId, name, category, atsFriendly, defaultAccent] of templates) {
    await db.collection("resumeTemplates").updateOne(
      { templateId },
      {
        $set: { templateId, name, category, atsFriendly, defaultAccent, active: true, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );
  }
  console.log("Seeded resumeTemplates (12).");

  // 10. Seed default settings
  await db.collection("settings").updateOne(
    { key: "site" },
    {
      $setOnInsert: {
        key: "site",
        value: {
          siteName: "Simant Shrestha",
          themeDefault: "dark",
          aiEnabled: true,
        },
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true }
  );

  console.log("\nAll 15 MongoDB collections initialized successfully.");
}

run()
  .catch((err) => {
    console.error("Database initialization failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
