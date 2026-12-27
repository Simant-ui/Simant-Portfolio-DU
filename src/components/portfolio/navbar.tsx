"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { SSMonogram } from "@/components/ss-monogram";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Projects", href: "/#projects" },
  { label: "Services", href: "/#services" },
  { label: "Collaboration", href: "/business-collaboration" },
  { label: "Problem Solving", href: "/problem-solving" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("/#home");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const offsets = NAV_ITEMS.map((item) => {
        const hashIdx = item.href.indexOf("#");
        if (hashIdx === -1) return { href: item.href, top: Infinity };
        const selector = item.href.slice(hashIdx);
        const el = document.querySelector(selector);
        if (!el) return { href: item.href, top: Infinity };
        return { href: item.href, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0] && offsets[0].top < 600) {
        setActive(offsets[0].href);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300 px-4 sm:px-6",
        scrolled ? "pt-3" : "pt-5"
      )}
    >
      <nav
        aria-label="Primary Navigation"
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300",
          scrolled
            ? "glass-surface"
            : "bg-transparent border border-transparent"
        )}
      >
        {/* Left: Brand */}
        <Link
          href="#home"
          className="flex items-center gap-2.5 shrink-0 group"
          aria-label="Simant Shrestha Home"
        >
          <SSMonogram className="w-8 h-8 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[var(--text-primary)]">
            SIMANT<span className="text-[var(--accent-primary)]">.</span>
          </span>
        </Link>

        {/* Center: Navigation Links */}
        <div className="hidden lg:flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 p-1 backdrop-blur-md">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActive(item.href)}
                className={cn(
                  "relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors",
                  isActive
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full bg-violet-500/15 border border-violet-500/25"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </div>

        {/* Right: Theme, AI Resume Builder, Let's Talk */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 text-[var(--text-primary)] transition hover:border-violet-500/40"
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun className="h-4 w-4 text-cyan-300" />
              ) : (
                <Moon className="h-4 w-4 text-violet-700" />
              )
            ) : (
              <Sun className="h-4 w-4 opacity-50" />
            )}
          </button>

          <Link
            href="/resume-builder"
            className="hidden sm:inline-flex animated-gradient-border group"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-secondary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition group-hover:bg-[var(--bg-elevated)]">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              AI Resume Builder
            </span>
          </Link>

          <Link
            href="/business-collaboration"
            className="hidden md:inline-flex items-center rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition hover:opacity-95"
          >
            Pitch Your Idea
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 text-[var(--text-primary)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl glass-surface p-4 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setActive(item.href);
                    setMobileOpen(false);
                  }}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-violet-500/10"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex flex-col gap-2">
                <Link
                  href="/resume-builder"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Sparkles className="h-4 w-4" />
                  AI Resume Builder
                </Link>
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
                >
                  Let&apos;s Talk
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
