"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { HERO_TITLES } from "@/lib/constants";

const Hero3DScene = dynamic(
  () => import("./hero-3d-scene").then((mod) => mod.Hero3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[340px] w-full items-center justify-center">
        <div className="h-48 w-48 rounded-full border border-violet-500/20 bg-violet-500/5 animate-pulse" />
      </div>
    ),
  }
);

export function HeroSection() {
  const [titleIndex, setTitleIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTitleIndex((i) => (i + 1) % HERO_TITLES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-28 pb-16 px-4 sm:px-6 overflow-hidden"
    >
      {/* Subtle atmospheric backdrop */}
      <div className="pointer-events-none absolute inset-0 aurora-glow" />
      <div className="pointer-events-none absolute inset-0 universe-grid opacity-60" />

      <div className="relative z-10 mx-auto grid max-w-7xl w-full grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
        {/* Left: Editorial Hero Typography */}
        <div className="lg:col-span-6 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-mono-tech text-xs text-[var(--text-secondary)]">
              Currently Learning, Building &amp; Innovating
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-display font-bold tracking-tight leading-[1.03] text-[clamp(2.75rem,6.5vw,6.2rem)]"
          >
            Hi, I&apos;m
            <br />
            <span className="text-gradient">Simant Shrestha.</span>
          </motion.h1>

          {/* Animated cycling title */}
          <div className="h-8 sm:h-9 overflow-hidden flex items-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={HERO_TITLES[titleIndex]}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="font-mono-tech text-sm sm:text-base font-medium text-cyan-500 dark:text-cyan-300"
              >
                {HERO_TITLES[titleIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]"
          >
            I transform ideas into digital experiences by combining technology,
            creativity, business strategy, and continuous innovation.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 hover:-translate-y-0.5"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/75 px-6 py-3 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-md transition hover:border-violet-500/40"
            >
              Let&apos;s Work Together
            </a>

            <Link
              href="/resume-builder"
              className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-600 dark:text-violet-300 transition hover:bg-violet-500/20"
            >
              <Sparkles className="h-4 w-4" />
              Create Your Resume with AI
            </Link>
          </motion.div>
        </div>

        {/* Right: Interactive 3D Sculpture */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.12 }}
          className="lg:col-span-6 h-[340px] sm:h-[460px] lg:h-[540px] w-full"
        >
          <Hero3DScene />
        </motion.div>
      </div>

      {/* Subtle Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 flex-col items-center gap-1.5 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
      >
        <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase">
          Scroll
        </span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
