// Google Analytics, only after a visitor says yes. The container already holds the Analytics tag, so never add gtag.js as well: visits would count twice.
export const CONTAINER = "GTM-PTBCQ936", STREAM = "G-H9ZDBG2JKR";
const KEY = "roamola-cookies", SIX_MONTHS = 182 * 864e5;
type W = Window & { dataLayer?: unknown[]; roamolaGa?: boolean } & Record<string, unknown>;
const w = () => window as unknown as W;
/** Real visits only. Tests switch it on for themselves. */
export function live() { try { return /(^|\.)roamola\.com$/.test(location.hostname) || localStorage.getItem("roamola-analytics-test") === "1"; } catch { return false; } }
/** yes, no, or null when they haven't been asked in the last six months. */
export function choice(): boolean | null { try { const c = JSON.parse(localStorage.getItem(KEY) ?? "null"); return c && typeof c.yes === "boolean" && Date.now() - c.at < SIX_MONTHS ? c.yes : null; } catch { return null; } }
export function choose(yes: boolean) {
  try { localStorage.setItem(KEY, JSON.stringify({ yes, at: Date.now() })); } catch { /* storage is off, so we ask again next time */ }
  if (yes) return start();
  w()[`ga-disable-${STREAM}`] = true;
  for (const c of document.cookie.split("; ").map((x) => x.split("=")[0]!)) if (/^_ga/.test(c)) for (const d of ["", `; domain=${location.hostname}`, `; domain=.${location.hostname.replace(/^www\./, "")}`]) document.cookie = `${c}=; Max-Age=0; path=/${d}`;
}
// Google reads the raw arguments object, so this can't take a rest parameter.
function gtag(..._: unknown[]) { (w().dataLayer ??= []).push(arguments); } // eslint-disable-line prefer-rest-params
export function start() {
  w()[`ga-disable-${STREAM}`] = false; if (w().roamolaGa) return; w().roamolaGa = true;
  // Counting is allowed. Adverts, and picking up emails or phone numbers from forms, never are.
  gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false }); gtag("js", new Date());
  w().dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script"); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}`; document.head.append(s);
}
/** Counts something useful, such as an enquiry sent. Never pass a name, email or anything a person typed. */
export function track(event: string, details: Record<string, string | number> = {}) { if (typeof window !== "undefined" && w().roamolaGa && choice()) gtag("event", event, details); }
