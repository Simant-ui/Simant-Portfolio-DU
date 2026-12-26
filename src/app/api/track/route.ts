import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import {
  PageViewModel,
  VisitorEventModel,
  VisitorModel,
  VisitorSessionModel,
} from "@/models/analytics";
import { parseTrafficSource, parseUserAgent } from "@/lib/nepal-time";

function maskIp(ip: string): string {
  if (!ip || ip === "::1" || ip === "127.0.0.1" || ip === "unknown") return "Local";
  if (ip.includes(".")) {
    const p = ip.split(".");
    if (p.length === 4) return `${p[0]}.${p[1]}.xxx.xxx`;
  }
  if (ip.includes(":")) {
    return `${ip.split(":").slice(0, 3).join(":")}::xxxx`;
  }
  return "Masked";
}

async function resolveApproxLocation(req: Request, rawIp: string) {
  // 1. Prefer trusted Cloudflare headers when available
  const cfCountry = req.headers.get("cf-ipcountry");
  const cfRegion = req.headers.get("cf-region");
  const cfCity = req.headers.get("cf-ipcity");
  const cfLat = req.headers.get("cf-iplatitude");
  const cfLon = req.headers.get("cf-iplongitude");

  if (cfCountry && cfCountry !== "XX") {
    return {
      country: cfCountry,
      region: cfRegion || "Unknown",
      city: cfCity || "Unknown",
      lat: cfLat ? Number(cfLat) : null,
      lon: cfLon ? Number(cfLon) : null,
      isp: "Cloudflare Edge",
    };
  }

  // 2. If public IP, try HTTPS IP geolocation (ipwho.is) with strict timeout
  const isPrivate =
    !rawIp ||
    rawIp === "unknown" ||
    rawIp === "::1" ||
    rawIp.startsWith("127.") ||
    rawIp.startsWith("10.") ||
    rawIp.startsWith("192.168.") ||
    rawIp.startsWith("172.");

  if (!isPrivate) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`https://ipwho.is/${encodeURIComponent(rawIp)}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        if (json?.success !== false) {
          return {
            country: String(json.country || "Unknown"),
            region: String(json.region || "Unknown"),
            city: String(json.city || "Unknown"),
            lat: typeof json.latitude === "number" ? json.latitude : null,
            lon: typeof json.longitude === "number" ? json.longitude : null,
            isp: String(json.connection?.isp || json.connection?.org || "Unknown"),
          };
        }
      }
    } catch {
      // fall through gracefully
    }
  }

  return {
    country: "Unknown",
    region: "Unknown",
    city: isPrivate ? "Localhost / Dev" : "Unknown",
    lat: null as number | null,
    lon: null as number | null,
    isp: isPrivate ? "Local Network" : "Unknown",
  };
}

export async function POST(req: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ tracked: false });
    }

    const body = await req.json();
    const visitorId = String(body.visitorId || "").slice(0, 80);
    const sessionId = String(body.sessionId || "").slice(0, 80);
    const kind = String(body.kind || "pageview"); // "pageview" | "heartbeat" | "event"
    const path = String(body.path || "/").slice(0, 180);

    // Never track admin dashboard browsing
    if (!visitorId || !sessionId || path.startsWith("/admin")) {
      return NextResponse.json({ tracked: false });
    }

    await connectDB();

    const ua = req.headers.get("user-agent") || "";
    const { deviceType, browser, os } = parseUserAgent(ua);
    const forwarded = req.headers.get("x-forwarded-for");
    const rawIp = forwarded ? forwarded.split(",")[0].trim() : req.headers.get("x-real-ip") || "unknown";
    const maskedIp = maskIp(rawIp);
    const referrer = String(body.referrer || "").slice(0, 300);
    const trafficSource = parseTrafficSource(referrer);
    const now = new Date();

    if (kind === "heartbeat") {
      const session = (await VisitorSessionModel.findOne({ sessionId }).lean()) as
        | { startedAt?: Date }
        | null;
      if (session?.startedAt) {
        const dur = Math.max(0, Math.floor((now.getTime() - new Date(session.startedAt).getTime()) / 1000));
        await VisitorSessionModel.updateOne(
          { sessionId },
          { $set: { lastActiveAt: now, currentPage: path, durationSeconds: dur } }
        );
      }
      await VisitorModel.updateOne({ visitorId }, { $set: { lastVisit: now } });
      return NextResponse.json({ tracked: true });
    }

    if (kind === "event") {
      const eventName = String(body.event || "").slice(0, 80);
      if (eventName) {
        await VisitorEventModel.create({
          visitorId,
          sessionId,
          event: eventName,
          path,
          occurredAt: now,
        });
      }
      return NextResponse.json({ tracked: true });
    }

    // Standard pageview
    const existingSession = await VisitorSessionModel.findOne({ sessionId }).lean();

    if (!existingSession) {
      const geo = await resolveApproxLocation(req, rawIp);
      await VisitorModel.findOneAndUpdate(
        { visitorId },
        {
          $setOnInsert: {
            visitorId,
            firstVisit: now,
            country: geo.country,
            region: geo.region,
            city: geo.city,
            lat: geo.lat,
            lon: geo.lon,
            isp: geo.isp,
            maskedIp,
            deviceType,
            browser,
            os,
          },
          $set: { lastVisit: now },
          $inc: { totalVisits: 1, totalPageViews: 1 },
        },
        { upsert: true }
      );

      await VisitorSessionModel.create({
        sessionId,
        visitorId,
        currentPage: path,
        visitedPages: [path],
        trafficSource,
        deviceType,
        browser,
        os,
        country: geo.country,
        region: geo.region,
        city: geo.city,
        lat: geo.lat,
        lon: geo.lon,
        isp: geo.isp,
        maskedIp,
        startedAt: now,
        lastActiveAt: now,
        durationSeconds: 0,
      });
    } else {
      const startedAt = new Date((existingSession as { startedAt?: Date }).startedAt || now);
      const dur = Math.max(0, Math.floor((now.getTime() - startedAt.getTime()) / 1000));
      await VisitorSessionModel.updateOne(
        { sessionId },
        {
          $set: { currentPage: path, lastActiveAt: now, durationSeconds: dur },
          $addToSet: { visitedPages: path },
        }
      );
      await VisitorModel.updateOne(
        { visitorId },
        { $set: { lastVisit: now }, $inc: { totalPageViews: 1 } }
      );
    }

    await PageViewModel.create({
      visitorId,
      sessionId,
      path,
      referrer,
      viewedAt: now,
    });

    return NextResponse.json({ tracked: true });
  } catch (err) {
    console.error("[api/track] Error:", err);
    return NextResponse.json({ tracked: false });
  }
}
