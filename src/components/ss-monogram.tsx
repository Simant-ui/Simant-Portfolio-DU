"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function SSMonogram({
  className = "w-9 h-9",
  showGlow = false,
  src = "/images/simant-logo.png",
}: {
  className?: string;
  showGlow?: boolean;
  src?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-[22%] shrink-0",
        showGlow && "shadow-[0_0_28px_rgba(139,92,246,0.45),0_0_14px_rgba(34,211,238,0.3)]",
        className
      )}
    >
      <img
        src={src}
        alt="Simant Shrestha Logo"
        className="h-full w-full object-contain scale-[1.24]"
        draggable={false}
      />
    </span>
  );
}
