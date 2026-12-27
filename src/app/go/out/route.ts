import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { one, q } from "@/lib/db";
import { SITE } from "@/lib/auth";
import { CITIES } from "@/lib/planner/cities";
import { fill, paidLinks, PARTNERS } from "@/lib/planner/partners";
import { hotelUrl, stayOrigin } from "@/lib/planner/hotels";
import { mayPrice } from "@/lib/planner/api";
import { rooms } from "@/lib/planner/plan";
const city = z.string().refine((s) => Object.hasOwn(CITIES, s)), Ask = z.object({ p: z.enum(["hotel", ...Object.keys(PARTNERS)]), c: city, to: city.optional(), a: z.iso.date(), b: z.iso.date(), n: z.coerce.number().int().min(1).max(6), h: z.string().regex(/^[\w-]{1,40}$/).optional(), s: z.coerce.number().int().min(0).max(5_000_000).optional() });
/** Opens a booking site for one part of a trip. It takes a partner's short name, never a web address, so nobody can use it to send people elsewhere. */
export async function GET(req: NextRequest) {
  const p = Ask.safeParse(Object.fromEntries(req.nextUrl.searchParams)); if (!p.success || p.data.b < p.data.a) return NextResponse.redirect(`${SITE}/uk/plan`, 302); const v = p.data;
  const bot = /bot|crawl|spider|preview|headless/i.test(req.headers.get("user-agent") ?? "bot"), log = async (link: number | null) => (bot ? 0 : (await one<{ id: number }>("insert into planner_click (partner, part, city, shown_pence, link_id) values ($1,$2,$3,$4,$5) returning id", [v.p, v.p === "hotel" ? "stay" : PARTNERS[v.p as keyof typeof PARTNERS].for, v.c, v.s ?? null, link]))!.id);
  const out = (url: string) => new NextResponse(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "origin" } });
  if (v.p === "hotel") { if (!v.h || !stayOrigin() || !(await mayPrice())) return NextResponse.redirect(`${SITE}/uk/plan`, 302); const place = await one<{ place_id: string }>("select place_id from planner_place where city = $1", [v.c]); return out(hotelUrl({ city: v.c, from: v.a, to: v.b, adults: v.n }, place?.place_id ?? null, v.h, await log(null))); }
  const link = (await paidLinks()).get(v.p), o = { city: v.c, to: v.to ?? v.c, from: v.a, end: v.b, adults: v.n, rooms: rooms(v.n).length }, id = await log(link?.id ?? null);
  if (link && !bot) await q("insert into affiliate_click (link_id, page) values ($1, 'trip-planner')", [link.id]); return out(link ? fill(link.url, o, id) : PARTNERS[v.p as keyof typeof PARTNERS].url(o));
}
