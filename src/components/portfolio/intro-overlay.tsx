"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SSMonogram } from "@/components/ss-monogram";

const STORAGE_KEY = "simant_intro_seen_v1";

export function IntroOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const alreadySeen = sessionStorage.getItem(STORAGE_KEY) === "true";
      if (!reduced && !alreadySeen) {
        setVisible(true);
        const timer = window.setTimeout(() => {
          setVisible(false);
          sessionStorage.setItem(STORAGE_KEY, "true");
        }, 2600);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const skip = () => {
    setVisible(false);
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050509] text-[#F8FAFC] overflow-hidden"
          role="dialog"
          aria-label="Welcome intro animation"
        >
          <div className="pointer-events-none absolute inset-0 aurora-glow" />

          {/* Orbital light ring */}
          <div className="relative flex items-center justify-center mb-7">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "linear" }}
              className="absolute h-36 w-36 rounded-full border border-violet-500/25 border-t-cyan-400 border-r-violet-400"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
              className="absolute h-48 w-48 rounded-full border border-white/5 border-b-violet-400/50"
            />
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10"
            >
              <SSMonogram className="w-[90px] h-[90px]" showGlow />
            </motion.div>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.55 }}
            className="font-display text-2xl sm:text-3xl font-bold tracking-[0.22em] text-white"
          >
            SIMANT SHRESTHA.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.55 }}
            className="mt-2.5 text-sm sm:text-base text-slate-400 font-mono-tech tracking-wide"
          >
            Welcome to My Digital Universe.
          </motion.p>

          <button
            type="button"
            onClick={skip}
            className="absolute bottom-8 right-8 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur transition hover:bg-white/10 hover:text-white"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
