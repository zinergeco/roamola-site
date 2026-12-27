"use server";
import { revalidatePath } from "next/cache";
import { q } from "@/lib/db";
import { audit, needStaff } from "@/lib/auth";
import { CITIES } from "@/lib/planner/cities";
import { placeId, searchHotels } from "@/lib/planner/hotels";
import { today } from "@/lib/levies";
import { addDays } from "@/lib/calc";
import type { Result } from "@/components/forms";
/** Searches one city on five dates in the next 90 days, for two adults and one night, and keeps a summary, not the prices. */
export async function testCity(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff(), city = String(d.get("city")); if (!Object.hasOwn(CITIES, city)) return { error: "Choose a city." };
  try { await placeId(city); } catch { return { error: "The supplier didn't find that city. Check the key." }; }
  const dates = [14, 30, 45, 60, 85].map((n) => addDays(today(), n)), got = await Promise.all(dates.map((from) => searchHotels({ city, from, to: addDays(from, 1), adults: 2 }))), ok = got.filter((r) => r.ok), all = ok.flatMap((r) => (r.ok ? r.offers : [])), has = (n: string) => all.some((o) => o.name.toLowerCase().includes(n));
  if (!ok.length) return { error: "No answer from the supplier. Try again in a minute." };
  await q("update planner_place set checked_at = now(), result = $2 where city = $1", [city, JSON.stringify({ answered: ok.length, hotels: Math.round(all.length / ok.length), travelodge: has("travelodge"), premier: has("premier inn") })]); await audit(p, "Tested hotel prices", city); revalidatePath("/admin/planner"); return { ok: "Tested." };
}
