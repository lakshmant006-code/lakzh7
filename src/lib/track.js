/* Visit tracking for outreach links (e.g. /open-doorway?utm_campaign=...).
   Two layers:
   1. Google Analytics 4 events (window.gtag, set up in index.html), tagged with the link's campaign.
   2. A first-party pixel, /api/px, that writes one line per event to the site's Vercel logs, so a visit shows up
      even when an ad blocker stops Google. It records the campaign, event, page and coarse device and location,
      never the IP address. */

const KEY = "lz_campaign";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/* the campaign this visit arrived with; kept for the whole tab session so later pages stay attributed */
export function campaign() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get("utm_campaign")) {
      const c = Object.fromEntries(UTM.filter((k) => q.get(k)).map((k) => [k, q.get(k).slice(0, 80)]));
      sessionStorage.setItem(KEY, JSON.stringify(c));
      return c;
    }
    return JSON.parse(sessionStorage.getItem(KEY) || "null") || {};
  } catch {
    return {};
  }
}

let visitId = null;
const vid = () => {
  if (visitId) return visitId;
  try {
    visitId = sessionStorage.getItem("lz_vid") || Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("lz_vid", visitId);
  } catch {
    visitId = Math.random().toString(36).slice(2, 10);
  }
  return visitId;
};

/* send one event to GA4 and (for the ones that matter) to the first-party pixel */
export function track(event, params = {}, { pixel = true } = {}) {
  const c = campaign();
  const data = { ...params, campaign: c.utm_campaign || "(none)", content: c.utm_content, source: c.utm_source, medium: c.utm_medium };
  try {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === "function") window.gtag("event", event, data);
    else window.dataLayer.push({ event, ...data });
  } catch { /* analytics must never break the page */ }
  if (!pixel) return;
  try {
    const body = JSON.stringify({ e: event, v: vid(), p: window.location.pathname, r: document.referrer || "", t: Math.round(performance.now() / 1000), ...data });
    const sent = navigator.sendBeacon?.("/api/px", new Blob([body], { type: "application/json" }));
    if (!sent) fetch("/api/px", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
  } catch { /* ignore */ }
}

/* engagement on one page: opened, time actually engaged (milestones), clicks by label, and leaving */
export function trackEngagement(page, root = document) {
  const start = Date.now();
  let engaged = 0, lastActive = Date.now(), clicks = 0, left = false;
  const marks = [10, 30, 60, 120, 300, 600];
  track(`${page}_open`);

  const active = () => { lastActive = Date.now(); };
  const tick = setInterval(() => {
    // count a second only while the tab is visible and someone touched it in the last 30s
    if (document.visibilityState === "visible" && Date.now() - lastActive < 30000) engaged += 1;
    if (marks.length && engaged >= marks[0]) track(`${page}_engaged`, { seconds: marks.shift() });
  }, 1000);

  const click = (e) => {
    const el = e.target.closest?.("button, a, [role=button], summary");
    if (!el) return;
    clicks += 1;
    const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) || el.tagName.toLowerCase();
    track(`${page}_click`, { label });
  };
  const leave = () => {
    if (left) return;
    left = true;
    track(`${page}_leave`, { seconds: Math.round((Date.now() - start) / 1000), engaged, clicks });
  };
  const vis = () => { if (document.visibilityState === "hidden") leave(); else { left = false; active(); } };

  ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((ev) => root.addEventListener(ev, active, { passive: true, capture: true }));
  root.addEventListener("click", click, true);
  document.addEventListener("visibilitychange", vis);
  window.addEventListener("pagehide", leave);
  return () => {
    leave();
    clearInterval(tick);
    ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach((ev) => root.removeEventListener(ev, active, { capture: true }));
    root.removeEventListener("click", click, true);
    document.removeEventListener("visibilitychange", vis);
    window.removeEventListener("pagehide", leave);
  };
}
