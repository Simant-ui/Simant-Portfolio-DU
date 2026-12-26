"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Compass,
  GraduationCap,
  Layers,
  MapPin,
  Quote,
  TrendingUp,
} from "lucide-react";
import { BRAND } from "@/lib/constants";
import { usePortfolioData } from "./portfolio-data-provider";

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55 },
};

export function AboutBento() {
  const { profile, experiences, education, sectionVisibility } = usePortfolioData();
  if (sectionVisibility.about === false) return null;

  const currentCompany = experiences[0];
  const currentEducation = education[0];

  return (
    <section id="about" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div {...reveal} className="max-w-2xl mb-12">
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 dark:text-violet-400 mb-3">
            About Me
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            More Than a Developer.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)]">
            I believe the best digital experiences are created where technology,
            design, and business come together.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Personal introduction card */}
          <motion.div
            {...reveal}
            className="md:col-span-6 lg:col-span-7 glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition hover:border-violet-500/35"
          >
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
                Introduction
              </span>
              <p className="mt-4 text-lg sm:text-xl leading-relaxed text-[var(--text-primary)]">
                {BRAND.intro}
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {profile.status && (
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  {profile.status}
                </span>
              )}
              <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-500 dark:text-violet-300">
                {BRAND.secondaryTagline}
              </span>
            </div>
          </motion.div>

          {/* Profile Image Card */}
          <motion.div
            {...reveal}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="md:col-span-3 lg:col-span-5 group rounded-3xl relative overflow-hidden min-h-[260px] border border-[var(--border-subtle)] bg-[#050509] shadow-xl"
          >
            <img
              src={profile.profileImageUrl || "/images/simant-profile-card.jpg"}
              alt={profile.fullName}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="relative z-10 flex h-full min-h-[260px] flex-col justify-end p-7 text-left">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white drop-shadow-sm">
                {profile.fullName}
              </h3>
              <p className="text-xs sm:text-sm font-mono-tech text-slate-200/90 mt-1 drop-shadow-sm">
                {BRAND.primaryTagline}
              </p>
            </div>
          </motion.div>

          {/* Current Workplace — only shown when a published, visible company exists in MongoDB */}
          {currentCompany && (
            <motion.a
              {...reveal}
              href={currentCompany.companyUrl || "#"}
              target={currentCompany.companyUrl ? "_blank" : undefined}
              rel={currentCompany.companyUrl ? "noopener noreferrer" : undefined}
              className="md:col-span-3 lg:col-span-4 glass-card rounded-3xl p-6 group transition hover:border-cyan-500/40"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-500 dark:text-cyan-300">
                  <Building2 className="h-5 w-5" />
                </div>
                {currentCompany.companyUrl && (
                  <ArrowUpRight className="h-5 w-5 text-[var(--text-secondary)] transition group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                )}
              </div>
              <p className="mt-5 font-mono-tech text-[11px] uppercase tracking-widest text-cyan-500 dark:text-cyan-400">
                {currentCompany.status || "Workplace"}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold">{currentCompany.company}</h3>
              {currentCompany.companyUrl && (
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  {currentCompany.companyUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                </p>
              )}
            </motion.a>
          )}

          {/* Location */}
          <motion.div
            {...reveal}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="md:col-span-3 lg:col-span-4 glass-card rounded-3xl p-6 transition hover:border-violet-500/35"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500 dark:text-violet-300">
              <MapPin className="h-5 w-5" />
            </div>
            <p className="mt-5 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
              Based In
            </p>
            <h3 className="mt-1 font-display text-xl font-bold">{profile.location}</h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Available for meaningful digital collaborations locally and worldwide.
            </p>
          </motion.div>

          {/* Education — only shown when a published, visible education record exists in MongoDB */}
          {currentEducation && (
            <motion.div
              {...reveal}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="md:col-span-3 lg:col-span-4 glass-card rounded-3xl p-6 transition hover:border-violet-500/35"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-500 dark:text-violet-300">
                <GraduationCap className="h-5 w-5" />
              </div>
              <p className="mt-5 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                Education
              </p>
              <h3 className="mt-1 font-display text-xl font-bold">{currentEducation.institution}</h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                {[currentEducation.degree, currentEducation.fieldOfStudy].filter(Boolean).join(" · ")}
              </p>
            </motion.div>
          )}

          {/* Tech + Business Bridge */}
          <motion.div
            {...reveal}
            className="md:col-span-3 lg:col-span-4 glass-card rounded-3xl p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">Technology Craft</h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Focused on clean, responsive web platforms, software solutions, and
              modern application experiences.
            </p>
          </motion.div>

          <motion.div
            {...reveal}
            className="md:col-span-3 lg:col-span-4 glass-card rounded-3xl p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">Business &amp; Finance</h3>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Bringing marketing strategy, sales perspective, and accounting
              understanding to every digital decision.
            </p>
          </motion.div>

          {/* Personal Quote */}
          <motion.div
            {...reveal}
            className="md:col-span-6 lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between bg-gradient-to-br from-violet-600/12 via-transparent to-cyan-500/10"
          >
            <Quote className="h-6 w-6 text-violet-400" />
            <p className="mt-4 font-display text-lg font-semibold leading-snug">
              &ldquo;{BRAND.quote}&rdquo;
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-mono-tech text-[var(--text-secondary)]">
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              Personal Philosophy
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
