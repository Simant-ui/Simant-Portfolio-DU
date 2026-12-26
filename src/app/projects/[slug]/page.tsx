import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Globe, Layers } from "lucide-react";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ProjectModel } from "@/models";
import { Navbar } from "@/components/portfolio/navbar";
import { Footer } from "@/components/portfolio/experience-services-contact";

export const dynamic = "force-dynamic";

async function loadProject(slug: string) {
  if (!isDatabaseConfigured()) return null;
  await connectDB();
  const doc = (await ProjectModel.findOne({
    slug,
    published: { $ne: false },
    showOnWebsite: { $ne: false },
  }).lean()) as Record<string, unknown> | null;
  return doc;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await loadProject(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${String(project.title)} — Case Study`,
    description: String(project.shortDescription || ""),
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await loadProject(slug);
  if (!project) notFound();

  const objectives = Array.isArray(project.objectives) ? (project.objectives as string[]) : [];
  const features = Array.isArray(project.features) ? (project.features as string[]) : [];
  const domain = String(project.domain || project.url || "");
  const url = String(project.url || "#");

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <Navbar />
      <main className="pt-32 pb-24 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-12">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Selected Work
          </Link>

          <header className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 dark:text-violet-400">
                Project {String(project.index || "01")}
              </span>
              <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                {String(project.category || "Web Project")}
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
              {String(project.title)}
            </h1>
            <p className="text-lg text-[var(--text-secondary)] max-w-3xl leading-relaxed">
              {String(project.overview || project.shortDescription || "")}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95"
            >
              Visit Live Website ({domain})
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </header>

          <div
            className="rounded-3xl border border-[var(--border-subtle)] p-10 sm:p-16 text-white relative overflow-hidden"
            style={{
              background:
                "radial-gradient(circle at 20% 25%, #8B5CF645, transparent 60%), radial-gradient(circle at 80% 80%, #22D3EE40, transparent 55%), #090912",
            }}
          >
            <Globe className="h-12 w-12 text-cyan-300/80 mb-5" />
            <p className="font-mono-tech text-xs uppercase tracking-widest text-white/70">
              Live Web Experience
            </p>
            <p className="mt-2 font-display text-2xl sm:text-4xl font-bold">{domain}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {objectives.length > 0 && (
              <section className="glass-card rounded-3xl p-7 space-y-4">
                <h2 className="font-display text-2xl font-bold">Objectives</h2>
                <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="glass-card rounded-3xl p-7 space-y-4">
              <h2 className="font-display text-2xl font-bold">My Contribution</h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {String(project.contribution || project.shortDescription || "")}
              </p>
            </section>
          </div>

          {features.length > 0 && (
            <section className="glass-card rounded-3xl p-7 space-y-5">
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-violet-400" />
                <h2 className="font-display text-2xl font-bold">Key Features</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {features.map((feat) => (
                  <div
                    key={feat}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3 text-sm font-medium"
                  >
                    {feat}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
