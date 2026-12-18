// First-party visit pixel. The site sends events here (sendBeacon JSON), and an <img src="/api/px?e=...&c=...">
// works too, e.g. as an email-open pixel. Each event becomes one "[visit]" JSON line in the server logs (Render, or Vercel runtime logs).
// Stored: event, campaign, page, visit id, seconds, coarse device, browser, country/region/city (from Cloudflare or Vercel headers).
// Never stored: the IP address or anything typed on the page.
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|uptime/i;
const clip = (v, n = 80) => (v == null ? undefined : String(v).replace(/[\r\n]+/g, " ").slice(0, n));

function device(ua) {
  const os = /iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "other";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "other";
  return { os, browser: br, mobile: /Mobi|iPhone|Android/.test(ua) };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  const ua = req.headers["user-agent"] || "";
  let d = {};
  if (req.method === "POST") {
    d = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : req.body || {};
  } else {
    d = req.query || {};
  }
  if (!BOT.test(ua)) {
    const h = req.headers;
    const line = {
      tag: "visit",
      at: new Date().toISOString(),
      e: clip(d.e, 40) || "view",
      campaign: clip(d.campaign || d.c || d.utm_campaign) || "(none)",
      content: clip(d.content || d.utm_content),
      source: clip(d.source || d.utm_source),
      page: clip(d.p, 120),
      visit: clip(d.v, 16),
      label: clip(d.label, 60),
      seconds: d.seconds != null ? Number(d.seconds) || 0 : undefined,
      engaged: d.engaged != null ? Number(d.engaged) || 0 : undefined,
      clicks: d.clicks != null ? Number(d.clicks) || 0 : undefined,
      t: d.t != null ? Number(d.t) || 0 : undefined,
      ref: clip(d.r || h.referer, 120),
      ...device(ua),
      country: h["cf-ipcountry"] || h["x-vercel-ip-country"],
      region: h["cf-region"] || h["x-vercel-ip-country-region"],
      city: h["cf-ipcity"] || (h["x-vercel-ip-city"] ? decodeURIComponent(h["x-vercel-ip-city"]) : undefined),
    };
    console.log(`[visit] ${JSON.stringify(line)}`);
  }
  if (req.method === "POST") { res.status(204).end(); return; }
  res.setHeader("Content-Type", "image/gif");
  res.status(200).send(GIF);
}
