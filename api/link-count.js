import { neon } from "@neondatabase/serverless";

// Keep the possible rows per day bounded. Never store raw URLs or visitor IDs.
const events = new Set(["view","instagram","tiktok","youtube","linkedin","anti-larp","shop","ko-fi",
  "lovable","jellyjelly","muse","modeling","partnerships","media-kit","ai-girls","sprout","projects",
  "home","blog","copy-jellyjelly","copy-muse","share"]);
const sources = new Set(["instagram","tiktok","youtube","linkedin","website","other","direct"]);
const devices = new Set(["small","large"]);

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (!["https://marissacodes.com","https://www.marissacodes.com"].includes(req.headers.origin)
      || (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")) {
    return res.status(403).end();
  }
  if (!req.headers["content-type"]?.startsWith("application/json")
      || Number(req.headers["content-length"]) > 256) return res.status(400).end();
  const { event, source, device } = req.body || {};
  if (!events.has(event) || !sources.has(source) || !devices.has(device)) return res.status(400).end();
  if (req.headers.dnt === "1" || req.headers["sec-gpc"] === "1" || /bot|crawler|spider|preview/i.test(req.headers["user-agent"] || "")) {
    return res.status(204).end();
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`INSERT INTO mari_links.daily_counts AS counts (event, source, device)
      VALUES (${event}, ${source}, ${device})
      ON CONFLICT (day, event, source, device) DO UPDATE SET total = counts.total + 1`;
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
}
