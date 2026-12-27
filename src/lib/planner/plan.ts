// The trip itself: no prices are made up here. A part has a live price, a price the traveller typed, or none.
import { z } from "zod";
import { addDays, levyFor, type Levy } from "../calc";
import { CITIES, NAMES } from "./cities";
export const FRESH_MS = 5 * 60_000, MAX_DAYS = 14;
const city = z.string().refine((s) => Object.hasOwn(CITIES, s)), iso = z.iso.date(), pence = z.number().int().min(0).max(5_000_000), key = z.string().max(80);
export const PlanSchema = z.object({
  home: city, stops: z.array(z.object({ id: z.string().regex(/^[a-z0-9]{1,12}$/), c: city, n: z.number().int().min(1).max(14) })).min(1).max(8),
  start: iso, days: z.number().int().min(1).max(MAX_DAYS), ppl: z.number().int().min(1).max(6), back: z.boolean(),
  found: z.record(key, pence).default({}), done: z.array(key).max(40).default([]), todo: z.array(key).max(60).default([]), notes: z.record(z.string().regex(/^\d{1,3}$/), z.string().max(500)).default({}),
});
export type Plan = z.infer<typeof PlanSchema>;
export type Offer = { id: string; name: string; pence: number; later: number; refundable: boolean; checked: string };
export type Part = { kind: "ride"; key: string; from: string; to: string; date: string } | { kind: "stay"; key: string; city: string; date: string; end: string; nights: number; rooms: number };
export const rooms = (adults: number) => Array.from({ length: Math.ceil(adults / 2) }, (_, i) => ({ adults: Math.min(2, adults - i * 2) }));
export function parts(p: Pick<Plan, "home" | "stops" | "ppl" | "back">, start: string): Part[] {
  const out: Part[] = []; let at = p.home, date = start;
  const ride = (to: string, id: string) => { if (at !== to) out.push({ kind: "ride", key: `r-${id}`, from: at, to, date }); };
  for (const s of p.stops) { ride(s.c, s.id); const end = addDays(date, s.n); out.push({ kind: "stay", key: `s-${s.id}`, city: s.c, date, end, nights: s.n, rooms: rooms(p.ppl).length }); date = end; at = s.c; }
  if (p.back) ride(p.home, "home"); return out;
}
export const fresh = (o: Offer | undefined, now = Date.now()) => !!o && now - Date.parse(o.checked) < FRESH_MS;
export type Priced = { key: string; pence: number | null; from: "live" | "you" | null; levy: number | null; how: string };
/** What each part costs. The levy is added only to prices people type, because a hotel's own total may already hold it. */
export function price(p: Plan, list: Part[], levies: Levy[], picks: Record<string, Offer>, bookedOn: string, now = Date.now()): Priced[] {
  return list.map((x) => {
    const o = picks[x.key], live = x.kind === "stay" && fresh(o, now) ? o!.pence + o!.later : null, typed = p.found[x.key] ?? null, base = live ?? typed;
    const l = x.kind === "stay" ? levies.find((v) => v.key === CITIES[x.city]!.levy) : undefined;
    const r = l && x.kind === "stay" && base !== null ? levyFor(l, { nights: x.nights, roomTotal: base / 100, people: p.ppl, arrival: x.date, bookedOn }) : null;
    return { key: x.key, pence: base, from: live !== null ? "live" : typed !== null ? "you" : null, levy: r ? Math.round(r.amount * 100) : null, how: r?.how ?? "" };
  });
}
export function totals(list: Part[], priced: Priced[]) {
  const got = priced.filter((x) => x.pence !== null), levy = priced.reduce((a, x) => a + (x.from === "you" ? x.levy ?? 0 : 0), 0), sum = (k: Part["kind"]) => list.reduce((a, x, i) => a + (x.kind === k ? priced[i]!.pence ?? 0 : 0), 0);
  return { travel: sum("ride"), stays: sum("stay"), levy, all: sum("ride") + sum("stay") + levy, missing: list.length - got.length };
}
export type Day = { start: string; stays: (number | null)[] };
/** Names a cheapest day only when every day has every stay priced, so unlike totals are never compared. */
export function cheapest(days: Day[], expected: number) {
  if (days.length < expected || !days.length || days.some((d) => d.stays.some((x) => x === null))) return null;
  const t = days.map((d) => ({ start: d.start, total: d.stays.reduce<number>((a, x) => a + x!, 0) })).sort((a, b) => a.total - b.total || a.start.localeCompare(b.start)); return t[0]!;
}
export type Entry = { when: string; text: string; todo?: string };
export function agenda(p: Plan, start: string, picks: Record<string, Offer> = {}): { date: string; place: string; items: Entry[] }[] {
  const list = parts(p, start), nights = p.stops.reduce((a, s) => a + s.n, 0), days = Array.from({ length: nights + 1 }, (_, i) => ({ date: addDays(start, i), place: "", items: [] as Entry[] })); let i = 0; const seen = new Set<string>();
  for (const x of list) {
    const booked = p.done.includes(x.key) ? " (booked)" : "";
    if (x.kind === "ride") days[i]!.items.push({ when: "Travel", text: `${x.from} to ${x.to}${booked}` });
    else { days[i]!.items.push({ when: "Stay", text: `Check in${picks[x.key] ? `: ${picks[x.key]!.name}` : ""}, ${x.city}${booked}` }); for (let d = 0; d < x.nights; d++) days[i + d]!.place = x.city;
      if (!seen.has(x.city)) { seen.add(x.city); CITIES[x.city]!.see.map(([t], n) => ({ t, k: `${x.city}|${n}` })).filter((v) => p.todo.includes(v.k)).forEach((v, n) => days[i + (x.nights > 1 ? 1 + (n % (x.nights - 1)) : 0)]!.items.push({ when: "Visit", text: v.t, todo: v.k })); }
      i += x.nights; }
  }
  days[nights]!.place = p.back ? p.home : p.stops.at(-1)!.c; return days;
}
export { NAMES };
