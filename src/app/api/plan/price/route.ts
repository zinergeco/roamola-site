import { PlanSchema, parts, MAX_DAYS } from "@/lib/planner/plan";
import { searchHotels } from "@/lib/planner/hotels";
import { body, mayPrice, no, ours } from "@/lib/planner/api";
import { addDays } from "@/lib/calc";
import { allow } from "@/lib/db";
import { ip } from "@/lib/auth";
import { today } from "@/lib/levies";
const Ask = PlanSchema.pick({ home: true, stops: true, start: true, days: true, ppl: true, back: true });
/** Sends the hotel total for each departure day as soon as it's ready, three days at a time. */
export async function POST(req: Request) {
  if (!ours(req)) return no("Not allowed", 403); const p = Ask.safeParse(await body(req)); if (!p.success) return no("Check your stops and dates."); const v = p.data;
  if (v.start < today()) return no("Choose a date from today."); if (!(await mayPrice())) return no("Hotel prices aren't switched on yet.", 503); if (!(await allow(`price:${await ip()}`, 10, 1))) return no("That's a lot of searches. Wait a minute.", 429);
  const queue = Array.from({ length: Math.min(v.days, MAX_DAYS) }, (_, i) => addDays(v.start, i)), enc = new TextEncoder(); let gone = false; req.signal.addEventListener("abort", () => { gone = true; });
  return new Response(new ReadableStream({ async start(c) {
    const work = async () => { for (let d = queue.shift(); d && !gone; d = queue.shift()) {
      const stays = await Promise.all(parts(v, d).filter((x) => x.kind === "stay").map(async (x) => { const r = await searchHotels({ city: x.city, from: x.date, to: x.end, adults: v.ppl }), b = r.ok ? r.offers[0] : undefined; return b ? b.pence + b.later : null; }));
      if (!gone) try { c.enqueue(enc.encode(JSON.stringify({ start: d, stays }) + "\n")); } catch { gone = true; } } };
    await Promise.all([work(), work(), work()]); try { c.close(); } catch { /* already closed */ }
  }, cancel() { gone = true; } }), { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
