"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const VISITOR_KEY = "simant_vid_v1";
const SESSION_KEY = "simant_sid_v1";

function getOrCreateId(storage: Storage, key: string, prefix: string): string {
  try {
    let val = storage.getItem(key);
    if (!val) {
      val = `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
      storage.setItem(key, val);
    }
    return val;
  } catch {
    return `${prefix}_anon`;
  }
}

export function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (typeof window === "undefined") return;

    const visitorId = getOrCreateId(window.localStorage, VISITOR_KEY, "vis");
    const sessionId = getOrCreateId(window.sessionStorage, SESSION_KEY, "ses");

    const send = (payload: Record<string, unknown>) => {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId, sessionId, path: pathname, ...payload }),
        keepalive: true,
      }).catch(() => {});
    };

    send({ kind: "pageview", referrer: document.referrer || "" });

    const hb = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        send({ kind: "heartbeat" });
      }
    }, 20_000);

    return () => window.clearInterval(hb);
  }, [pathname]);

  return null;
}
