import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  EducationModel,
  ExperienceModel,
  PortfolioProfileModel,
  ProjectModel,
  ServiceModel,
  SettingModel,
  TechnologyModel,
} from "@/models";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getModel(kind: string): any {
  switch (kind) {
    case "projects":
      return ProjectModel;
    case "experiences":
      return ExperienceModel;
    case "education":
      return EducationModel;
    case "technologies":
      return TechnologyModel;
    case "services":
      return ServiceModel;
    default:
      return null;
  }
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const [profile, projects, experiences, education, technologies, services, sectionSetting] =
    await Promise.all([
      PortfolioProfileModel.findOne({}).lean(),
      ProjectModel.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      ExperienceModel.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      EducationModel.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      TechnologyModel.find({}).sort({ order: 1 }).lean(),
      ServiceModel.find({}).sort({ order: 1 }).lean(),
      SettingModel.findOne({ key: "sectionVisibility" }).lean(),
    ]);

  const mapIds = (arr: unknown[]) =>
    arr.map((d) => ({ ...(d as Record<string, unknown>), id: String((d as Record<string, unknown>)._id) }));

  return NextResponse.json({
    profile,
    projects: mapIds(projects),
    experiences: mapIds(experiences),
    education: mapIds(education),
    technologies: mapIds(technologies),
    services: mapIds(services),
    sectionVisibility: (sectionSetting as { value?: Record<string, boolean> } | null)?.value || {
      about: true,
      education: true,
      experience: true,
      projects: true,
      expertise: true,
      technologies: true,
      services: true,
      collaboration: true,
    },
  });
}

async function bumpContentVersion() {
  await SettingModel.findOneAndUpdate(
    { key: "contentVersion" },
    { $inc: { "value.version": 1 }, $set: { "value.updatedAt": new Date().toISOString() } },
    { upsert: true }
  );
  revalidatePath("/");
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const Model = getModel(String(body.kind || ""));
  if (!Model) return NextResponse.json({ error: "Invalid collection" }, { status: 400 });

  await connectDB();
  const payload = { ...(body.data || {}) };
  if (body.kind === "projects" && !payload.slug && payload.title) {
    payload.slug = String(payload.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  if (body.kind === "projects" && payload.url && !payload.domain) {
    try {
      payload.domain = new URL(payload.url).hostname.replace(/^www\./, "");
    } catch {
      payload.domain = String(payload.url);
    }
  }
  if (payload.showOnWebsite === undefined) payload.showOnWebsite = false;
  if (payload.published === undefined) payload.published = true;

  const doc = await Model.create(payload);
  await bumpContentVersion();
  return NextResponse.json({ success: true, item: { ...doc.toObject(), id: String(doc._id) } }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  await connectDB();

  // Contact / Profile update
  if (body.kind === "profile") {
    const existing = await PortfolioProfileModel.findOne({});
    if (existing) {
      await PortfolioProfileModel.findByIdAndUpdate(existing._id, {
        $set: {
          location: body.data.location ?? existing.location,
          "socialLinks.phone": body.data.phone ?? existing.socialLinks?.phone,
          "socialLinks.email": body.data.email ?? existing.socialLinks?.email,
          company: body.data.company ?? existing.company,
          companyUrl: body.data.companyUrl ?? existing.companyUrl,
          profileImageUrl:
            body.data.profileImageUrl !== undefined
              ? body.data.profileImageUrl
              : existing.profileImageUrl,
        },
      });
    } else {
      await PortfolioProfileModel.create({
        fullName: "Simant Shrestha",
        location: body.data.location || "Nepal",
        socialLinks: {
          phone: body.data.phone || "+977 9824718666",
          email: body.data.email || "Shrestha.finance2082@gmail.com",
        },
      });
    }
    await bumpContentVersion();
    return NextResponse.json({ success: true });
  }

  // Whole-section visibility update
  if (body.kind === "sectionVisibility") {
    await SettingModel.findOneAndUpdate(
      { key: "sectionVisibility" },
      { $set: { key: "sectionVisibility", value: body.data } },
      { upsert: true, new: true }
    );
    await bumpContentVersion();
    return NextResponse.json({ success: true });
  }

  const Model = getModel(String(body.kind || ""));
  if (!Model || !body.id) {
    return NextResponse.json({ error: "Invalid kind or id" }, { status: 400 });
  }

  const updated = await Model.findByIdAndUpdate(body.id, { $set: body.data || {} }, { new: true });
  if (!updated) return NextResponse.json({ error: "Record not found" }, { status: 404 });

  await bumpContentVersion();
  return NextResponse.json({ success: true, item: { ...updated.toObject(), id: String(updated._id) } });
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind") || "";
  const id = searchParams.get("id") || "";
  const Model = getModel(kind);
  if (!Model || !id) return NextResponse.json({ error: "Invalid kind or id" }, { status: 400 });

  await connectDB();
  await Model.findByIdAndDelete(id);
  await bumpContentVersion();
  return NextResponse.json({ success: true });
}
