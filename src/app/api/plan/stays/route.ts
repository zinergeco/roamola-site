import { z } from "zod";
import { CITIES } from "@/lib/planner/cities";
import { searchHotels } from "@/lib/planner/hotels";
import { body, mayPrice, no, ours } from "@/lib/planner/api";
import { addDays } from "@/lib/calc";
import { allow } from "@/lib/db";
import { ip } from "@/lib/auth";
import { today } from "@/lib/levies";
const Ask = z.object({ city: z.string().refine((s) => Object.hasOwn(CITIES, s)), from: z.iso.date(), nights: z.number().int().min(1).max(14), adults: z.number().int().min(1).max(6), hotel: z.string().regex(/^[\w-]{1,40}$/).optional() });
/** Places to stay for one part of the trip. With `hotel`, checks that one price again just before booking. */
export async function POST(req: Request) {
  if (!ours(req)) return no("Not allowed", 403); const p = Ask.safeParse(await body(req, 2000)); if (!p.success || p.data.from < today()) return no("Check the dates."); if (!(await mayPrice())) return no("Hotel prices aren't switched on yet.", 503); if (!(await allow(`stays:${await ip()}`, 40, 1))) return no("That's a lot of searches. Wait a minute.", 429);
  const v = p.data, r = await searchHotels({ city: v.city, from: v.from, to: addDays(v.from, v.nights), adults: v.adults }, { hotel: v.hotel, skipStore: !!v.hotel });
  return r.ok ? Response.json({ offers: r.offers.slice(0, 60) }, { headers: { "Cache-Control": "no-store" } }) : no("The hotel supplier didn't answer. Use the links to check prices.", 502);
}
