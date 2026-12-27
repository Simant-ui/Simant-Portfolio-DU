"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Handshake, Lightbulb, Rocket } from "lucide-react";

const CARDS = [
  {
    icon: Lightbulb,
    title: "Pitch Your Business Idea",
    desc: "Have a startup concept, product idea, or digital venture? Submit your proposal through our guided wizard with optional AI assistance.",
    cta: "Submit Your Idea",
    href: "/business-collaboration#pitch-form",
    accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  {
    icon: Handshake,
    title: "Explore Business Partnership",
    desc: "Looking for a technical partner, co-founder, marketing collaborator, or strategic alliance? Let's discuss mutual growth.",
    cta: "Become a Partner",
    href: "/partnership",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: Rocket,
    title: "Request a Digital Service",
    desc: "Need a custom website, software application, e-commerce store, automation, marketing, or finance support? Tell us your goals.",
    cta: "Request a Service",
    href: "/service-inquiry",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
];

export function BusinessHubHomeSection() {
  return (
    <section id="collaboration" className="relative py-24 px-4 sm:px-6 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 aurora-glow opacity-70" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="max-w-3xl mb-12"
        >
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-500 dark:text-cyan-400 mb-3">
            Simant Business &amp; Innovation Hub
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Your Idea. <span className="text-gradient">Our Next Opportunity.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-secondary)]">
            Have an innovative business idea, startup concept, or digital project?
            Let&apos;s combine technology, creativity, and business knowledge to build
            something meaningful together.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CARDS.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="glass-card rounded-3xl p-7 flex flex-col justify-between transition hover:-translate-y-1 hover:border-violet-500/40"
            >
              <div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${card.accent}`}>
                  <card.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {card.desc}
                </p>
              </div>
              <Link
                href={card.href}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-600 dark:text-cyan-300 hover:underline"
              >
                {card.cta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/business-collaboration"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20"
          >
            Pitch Your Idea
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/meeting-request"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 px-6 py-3 text-sm font-semibold hover:border-cyan-500/40 transition"
          >
            Request a Meeting
          </Link>
          <Link
            href="/problem-solving"
            className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-6 py-3 text-sm font-semibold text-violet-500 dark:text-violet-300 hover:bg-violet-500/20 transition"
          >
            Share a Problem
          </Link>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-6 py-3 text-sm font-semibold hover:border-violet-500/40 transition"
          >
            Let&apos;s Connect
          </a>
        </div>
      </div>
    </section>
  );
}
