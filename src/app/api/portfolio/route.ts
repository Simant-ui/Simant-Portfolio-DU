import { NextResponse } from "next/server";
import {
  BRAND,
  CONFIGURABLE_TECHNOLOGIES,
  DEFAULT_PROJECTS,
  EXPERTISE_AREAS,
  SERVICES_LIST,
} from "@/lib/constants";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import {
  EducationModel,
  ExperienceModel,
  PortfolioProfileModel,
  ProjectModel,
  ServiceModel,
  SettingModel,
  TechnologyModel,
} from "@/models";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        profile: BRAND,
        projects: DEFAULT_PROJECTS,
        experiences: [],
        education: [],
        expertise: EXPERTISE_AREAS,
        services: SERVICES_LIST,
        technologies: CONFIGURABLE_TECHNOLOGIES,
        sectionVisibility: {},
        source: "defaults",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    await connectDB();
    const visibleFilter = {
      published: { $ne: false },
      showOnWebsite: { $ne: false },
    };

    const [
      profileDoc,
      projectDocs,
      expDocs,
      eduDocs,
      techDocs,
      serviceDocs,
      sectionSetting,
    ] = await Promise.all([
      PortfolioProfileModel.findOne({}).lean(),
      ProjectModel.find(visibleFilter).sort({ order: 1, createdAt: 1 }).lean(),
      ExperienceModel.find(visibleFilter).sort({ order: 1, createdAt: 1 }).lean(),
      EducationModel.find(visibleFilter).sort({ order: 1, createdAt: 1 }).lean(),
      TechnologyModel.find({ confirmed: true, showOnWebsite: { $ne: false } })
        .sort({ order: 1 })
        .lean(),
      ServiceModel.find(visibleFilter).sort({ order: 1 }).lean(),
      SettingModel.findOne({ key: "sectionVisibility" }).lean(),
    ]);

    const profile = profileDoc
      ? {
          ...BRAND,
          ...(profileDoc as Record<string, unknown>),
          phoneDisplay:
            ((profileDoc as Record<string, unknown>).socialLinks as Record<string, string>)?.phone ||
            BRAND.phoneDisplay,
          email:
            ((profileDoc as Record<string, unknown>).socialLinks as Record<string, string>)?.email ||
            BRAND.email,
        }
      : BRAND;

    return NextResponse.json(
      {
        profile,
        projects: projectDocs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
        experiences: expDocs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
        education: eduDocs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
        expertise: EXPERTISE_AREAS,
        services: serviceDocs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
        technologies: techDocs.map((d) => ({ ...d, id: String((d as Record<string, unknown>)._id) })),
        sectionVisibility: (sectionSetting as { value?: Record<string, boolean> } | null)?.value || {},
        updatedAt: new Date().toISOString(),
        source: "database",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[api/portfolio] Error:", err);
    return NextResponse.json(
      {
        profile: BRAND,
        projects: DEFAULT_PROJECTS,
        experiences: [],
        education: [],
        expertise: EXPERTISE_AREAS,
        services: SERVICES_LIST,
        technologies: CONFIGURABLE_TECHNOLOGIES,
        sectionVisibility: {},
        source: "fallback",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
