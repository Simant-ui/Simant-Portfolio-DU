"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Globe, Monitor, Smartphone } from "lucide-react";
import { usePortfolioData, LiveProject } from "./portfolio-data-provider";
import { cn } from "@/lib/utils";

function BrowserMockup({
  project,
  mode,
}: {
  project: LiveProject;
  mode: "desktop" | "mobile";
}) {
  return (
    <div
      className={cn(
        "relative mx-auto overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0b0b14] shadow-2xl transition-all duration-500",
        mode === "mobile" ? "max-w-[260px]" : "w-full"
      )}
    >
      {/* Top browser chrome */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#121220] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        </div>
        <div className="mx-3 flex-1 truncate rounded-md bg-white/5 px-2.5 py-1 text-center font-mono-tech text-[11px] text-slate-300">
          {project.domain}
        </div>
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} live website`}
          className="text-slate-400 hover:text-cyan-300 transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Atmospheric visual preview surface */}
      <div
        className={cn(
          "relative flex flex-col justify-between p-6 sm:p-8 text-white overflow-hidden",
          mode === "mobile" ? "aspect-[9/14]" : "aspect-[16/10]"
        )}
        style={{
          background: `radial-gradient(circle at 20% 20%, ${project.accentFrom || "#8B5CF6"}40, transparent 58%), radial-gradient(circle at 85% 80%, ${project.accentTo || "#22D3EE"}35, transparent 55%), #090912`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-white/70">
            Project {project.index}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-medium backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live Website
          </span>
        </div>

        <div className="my-auto py-4">
          <Globe className="h-8 w-8 text-cyan-300/80 mb-3" />
          <h4 className={cn("font-display font-bold leading-tight", mode === "mobile" ? "text-xl" : "text-2xl sm:text-3xl")}>
            {project.title}
          </h4>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 line-clamp-2 max-w-md">
            {project.category}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] font-mono-tech text-slate-300">
          <span className="truncate">{project.url}</span>
          <span className="shrink-0 text-cyan-300">Visit →</span>
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const { projects, sectionVisibility } = usePortfolioData();
  const [viewModes, setViewModes] = useState<Record<string, "desktop" | "mobile">>({});

  if (sectionVisibility.projects === false || projects.length === 0) {
    return null;
  }

  return (
    <section id="projects" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-2xl mb-16"
        >
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 dark:text-violet-400 mb-3">
            Portfolio Showcase
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Selected Work.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)]">
            Turning Ideas into Real Digital Experiences.
          </p>
        </motion.div>

        <div className="space-y-20">
          {projects.map((project, idx) => {
            const reversed = idx % 2 === 1;
            const mode = viewModes[project.slug] || "desktop";
            return (
              <motion.article
                key={project.slug}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Mockup */}
                <div className={cn("lg:col-span-7", reversed && "lg:order-2")}>
                  <div className="mb-3 flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setViewModes((prev) => ({ ...prev, [project.slug]: "desktop" }))
                      }
                      aria-label={`Desktop preview of ${project.title}`}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition",
                        mode === "desktop"
                          ? "bg-violet-600 text-white"
                          : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      )}
                    >
                      <Monitor className="h-3 w-3" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setViewModes((prev) => ({ ...prev, [project.slug]: "mobile" }))
                      }
                      aria-label={`Mobile preview of ${project.title}`}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition",
                        mode === "mobile"
                          ? "bg-violet-600 text-white"
                          : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      )}
                    >
                      <Smartphone className="h-3 w-3" /> Mobile
                    </button>
                  </div>
                  <BrowserMockup project={project} mode={mode} />
                </div>

                {/* Details */}
                <div className={cn("lg:col-span-5 space-y-5", reversed && "lg:order-1")}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech text-sm font-semibold text-violet-500 dark:text-violet-400">
                      {project.index}
                    </span>
                    <span className="h-px w-8 bg-[var(--border-subtle)]" />
                    <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                      {project.category}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                    {project.title}
                  </h3>

                  <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
                    {project.shortDescription}
                  </p>

                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4">
                    <p className="font-mono-tech text-[11px] uppercase tracking-wider text-cyan-500 dark:text-cyan-400 mb-1">
                      My Contribution
                    </p>
                    <p className="text-sm text-[var(--text-primary)]">
                      {project.contribution}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                    >
                      Visit Live Website
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-violet-500/40"
                    >
                      Project Details
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
