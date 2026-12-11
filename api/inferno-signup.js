/**
 * Vercel serverless: Inferno by the Bay drop alerts + "vote the next bird".
 * Forwards each signup to FormSubmit, the same inbox the Sprout waitlist uses.
 */

const INBOX = "marissacurry@berkeley.edu";
const BIRDS = new Set(["pm-parrot", "vc-vulture", "recruiter-pigeon", "crypto-cockatoo", "none"]);

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
      catch (err) { reject(err); }
    });
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "POST only" });

  let p;
  try { p = await readBody(req); } catch { return json(res, 400, { error: "Invalid JSON body" }); }

  // Honeypot: bots fill every field.
  if (p.website) return json(res, 200, { ok: true });

  const email = String(p.email || "").trim().toLowerCase().slice(0, 200);
  const school = String(p.school || "").trim().slice(0, 120);
  const bird = String(p.bird || "none").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: "That email doesn’t look quite right." });
  if (!BIRDS.has(bird)) return json(res, 400, { error: "Pick a bird." });

  try {
    const r = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: "https://marissacodes.com",
        Referer: "https://marissacodes.com/inferno/live",
      },
      body: JSON.stringify({
        _subject: `Inferno drop alert signup (votes ${bird})`,
        _template: "table",
        _captcha: "false",
        _replyto: email,
        email,
        school,
        next_bird_vote: bird,
        source: "inferno-live",
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || data.success === "false" || data.success === false) {
      return json(res, 502, { error: "Couldn’t save that. Try again in a minute." });
    }
    return json(res, 200, { ok: true });
  } catch {
    return json(res, 502, { error: "Couldn’t save that. Try again in a minute." });
  }
}
