"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Code2,
  Globe,
  Landmark,
  Smartphone,
  TrendingUp,
} from "lucide-react";
import { EXPERTISE_AREAS } from "@/lib/constants";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code2,
  Globe,
  Smartphone,
  TrendingUp,
  Briefcase,
  Landmark,
};

export function ExpertiseSection() {
  return (
    <section id="expertise" className="relative py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-2xl mb-12"
        >
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-500 dark:text-cyan-400 mb-3">
            Professional Expertise
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            One Mind. Multiple Disciplines.
          </h2>
          <p className="mt-4 text-base text-[var(--text-secondary)]">
            Bridging engineering, digital growth, sales strategy, and financial
            awareness to deliver cohesive real-world outcomes.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {EXPERTISE_AREAS.map((area, idx) => {
            const Icon = ICON_MAP[area.icon] || Code2;
            return (
              <motion.article
                key={area.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="group relative rounded-3xl glass-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 overflow-hidden"
              >
                <div className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative z-10">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-cyan-500/10 text-violet-500 dark:text-cyan-300 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold">
                    {area.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {area.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {area.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-2.5 py-1 text-[11px] font-mono-tech text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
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
