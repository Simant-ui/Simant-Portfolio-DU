"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowLeft, Moon, Sparkles, Sun } from "lucide-react";
import { SSMonogram } from "@/components/ss-monogram";
import { cn } from "@/lib/utils";

const STUDIO_NAV = [
  { label: "Studio", href: "/resume-builder" },
  { label: "Create", href: "/resume-builder/create" },
  { label: "Templates", href: "/resume-builder/templates" },
  { label: "Editor", href: "/resume-builder/editor" },
  { label: "Cover Letter", href: "/cover-letter" },
  { label: "Checker", href: "/resume-checker" },
];

export function StudioHeader() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 h-16">
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2 group" title="Back to Portfolio">
            <SSMonogram className="h-8 w-8" />
          </Link>
          <div className="h-5 w-px bg-[var(--border-subtle)]" />
          <Link href="/resume-builder" className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-violet-500" />
            <span className="font-display text-sm font-bold tracking-tight hidden sm:inline">
              Simant AI Career Studio
            </span>
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Studio Navigation">
          {STUDIO_NAV.map((item) => {
            const active =
              item.href === "/resume-builder"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "bg-violet-500/15 text-violet-600 dark:text-violet-300"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-violet-500/40"
          >
            {mounted ? (
              theme === "dark" ? <Sun className="h-4 w-4 text-cyan-300" /> : <Moon className="h-4 w-4 text-violet-700" />
            ) : (
              <Sun className="h-4 w-4 opacity-50" />
            )}
          </button>
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
        </div>
      </div>
    </header>
  );
}
