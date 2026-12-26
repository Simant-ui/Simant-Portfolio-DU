"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "./portfolio-data-provider";
import { cn } from "@/lib/utils";

export function TechUniverse() {
  const { technologies, sectionVisibility } = usePortfolioData();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(technologies.map((t) => t.category)))],
    [technologies]
  );

  const visibleTech = useMemo(() => {
    if (selectedCategory === "All") return technologies;
    return technologies.filter((t) => t.category === selectedCategory);
  }, [selectedCategory, technologies]);

  if (sectionVisibility.technologies === false || technologies.length === 0) {
    return null;
  }

  return (
    <section className="relative py-20 px-4 sm:px-6 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-violet-500 dark:text-violet-400 mb-3">
              Technology Universe
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Tools &amp; Technologies.
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-xl">
              Configurable stack managed from the admin dashboard — displaying
              confirmed web and software technologies.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                  selectedCategory === cat
                    ? "bg-violet-600 text-white shadow-sm"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {visibleTech.map((tech, i) => (
            <motion.div
              key={tech.name}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className="group glass-card rounded-2xl p-4 text-center transition hover:border-cyan-400/40 hover:-translate-y-0.5"
            >
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/15 to-cyan-500/15 font-mono-tech text-xs font-bold text-violet-500 dark:text-cyan-300">
                {tech.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {tech.name}
              </p>
              <p className="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                {tech.category}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
