import { allow, one, q } from "../db";
import { send } from "../email";
import { FRESH_MS, rooms, type Offer } from "./plan";
const BASE = () => process.env.NUITEE_URL ?? "https://api.liteapi.travel/v3.0";
/** off: no key. test: a sandbox key, whose prices are pretend, so only staff see them. live: real prices. */
export function hotelMode(): "off" | "test" | "live" { const k = process.env.NUITEE_KEY ?? ""; return !k || !stayOrigin() ? "off" : k.startsWith("prod_") ? "live" : "test"; }
export function stayOrigin() { const o = process.env.STAY_ORIGIN ?? ""; return URL.canParse(o) && (new URL(o).protocol === "https:" || new URL(o).hostname === "localhost") ? new URL(o).origin : null; }
export type Search = { city: string; from: string; to: string; adults: number };
export type Result = { ok: true; offers: Offer[] } | { ok: false; reason: string };
const store = new Map<string, { until: number; value: Result }>(), busy = new Map<string, Promise<Result>>();
let fails = 0, pausedUntil = 0; export let lastFailure: { at: string; reason: string } | null = null;
export const paused = () => Date.now() < pausedUntil;
export const resetHotels = () => { store.clear(); busy.clear(); fails = 0; pausedUntil = 0; lastFailure = null; };
async function call(path: string, body?: object, signal?: AbortSignal) {
  if (paused()) throw new Error("paused");
  try {
    const t = AbortSignal.timeout(12_000), r = await fetch(BASE() + path, { method: body ? "POST" : "GET", headers: { "X-API-Key": process.env.NUITEE_KEY!, accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: signal ? AbortSignal.any([t, signal]) : t, cache: "no-store" });
    // An empty reply means nothing is free, not that something broke.
    if (r.status === 204) { fails = 0; return null; } if (!r.ok) throw new Error(`Supplier answered ${r.status}`);
    const j = await r.json(); fails = 0; return j;
  } catch (e) {
    if (signal?.aborted) throw e;
    lastFailure = { at: new Date().toISOString(), reason: e instanceof Error ? e.message : "No answer" };
    if (++fails >= 5) { fails = 0; pausedUntil = Date.now() + 60_000; if (process.env.LEADS_EMAIL && (await allow("hotel:alert", 1, 60).catch(() => false))) await send(process.env.LEADS_EMAIL, "Hotel prices have stopped", `The hotel supplier failed five times in a row. The planner now shows "Check price" links and tries again each minute.\n\nLast problem: ${lastFailure.reason}`); }
    throw e;
  }
}
export async function placeId(city: string) {
  const r = await one<{ place_id: string }>("select place_id from planner_place where city = $1", [city]); if (r) return r.place_id;
  const j = await call(`/data/places?textQuery=${encodeURIComponent(`${city}, United Kingdom`)}`), id = j?.data?.[0]?.placeId; if (typeof id !== "string") throw new Error("Place not found");
  await q("insert into planner_place (city, place_id) values ($1, $2) on conflict (city) do nothing", [city, id]); return id;
}
const toPence = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null);
/* eslint-disable @typescript-eslint/no-explicit-any */
/** Turns a reply into offers. Skips any hotel whose total isn't complete, in pounds and for every room. */
export function read(j: any, roomCount: number, checked = new Date().toISOString()): Offer[] {
  const names = new Map<string, string>((j?.hotels ?? []).map((h: any) => [h.id, h.name])), out: Offer[] = [];
  for (const h of j?.data ?? []) {
    const rates: any[] = h.roomTypes?.[0]?.rates ?? [], name = names.get(h.hotelId); if (!name || rates.length !== roomCount || !/^[\w-]{1,40}$/.test(h.hotelId)) continue;
    let pence = 0, later = 0, good = true;
    for (const r of rates) { const t = r.retailRate?.total?.[0], p = toPence(t?.amount); if (p === null || p === 0 || t.currency !== "GBP") { good = false; break; } pence += p; for (const f of r.retailRate.taxesAndFees ?? []) if (f.included === false) { const x = toPence(f.amount); if (x === null || (f.currency && f.currency !== "GBP")) good = false; else later += x; } }
    if (good) out.push({ id: h.hotelId, name: String(name).slice(0, 120), pence, later, refundable: rates.every((r) => r.cancellationPolicies?.refundableTag === "RFN"), checked });
  }
  return out.sort((a, b) => a.pence + a.later - b.pence - b.later);
}
export async function searchHotels(s: Search, o: { hotel?: string; signal?: AbortSignal; skipStore?: boolean } = {}): Promise<Result> {
  const mode = hotelMode(); if (mode === "off") return { ok: false, reason: "off" };
  const key = JSON.stringify([s.city, s.from, s.to, s.adults, o.hotel ?? ""]), now = Date.now(), hit = store.get(key);
  if (hit && hit.until > now && !o.skipStore) return hit.value; if (busy.has(key)) return busy.get(key)!;
  const job = (async (): Promise<Result> => {
    try {
      if (!(await allow("hotel:all", Number(process.env.HOTEL_DAILY_LIMIT ?? 3000), 1440))) return { ok: false, reason: "limit" };
      const occ = rooms(s.adults), where = o.hotel ? { hotelIds: [o.hotel] } : { placeId: await placeId(s.city) };
      // One visitor leaving must not cancel a search that another visitor is sharing, so the signal isn't passed on.
      const j = await call("/hotels/rates", { ...where, checkin: s.from, checkout: s.to, occupancies: occ, currency: "GBP", guestNationality: "GB", maxRatesPerHotel: 1, includeHotelData: true });
      if (j?.sandbox === true && mode === "live") return { ok: false, reason: "test prices" };
      const value: Result = { ok: true, offers: j ? read(j, occ.length) : [] };
      if (store.size > 2000) for (const [k, v] of store) if (v.until < Date.now()) store.delete(k); store.set(key, { until: Date.now() + FRESH_MS, value }); return value;
    } catch { return { ok: false, reason: "no answer" }; } finally { busy.delete(key); }
  })();
  busy.set(key, job); return job;
}
export function hotelUrl(s: Search, place: string | null, hotel?: string, click?: number) {
  const u = new URL(hotel ? `/hotels/${encodeURIComponent(hotel)}` : "/hotels", stayOrigin()!); if (place) u.searchParams.set("placeId", place);
  u.searchParams.set("checkin", s.from); u.searchParams.set("checkout", s.to); u.searchParams.set("occupancies", Buffer.from(JSON.stringify(rooms(s.adults))).toString("base64")); u.searchParams.set("currency", "GBP"); u.searchParams.set("language", "en"); if (click) u.searchParams.set("customTags", JSON.stringify({ CLICK_ID: String(click) })); return u.toString();
}
