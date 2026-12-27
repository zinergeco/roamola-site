import { NextRequest } from "next/server";
import { me } from "@/lib/auth";
import { q } from "@/lib/db";
import { csv } from "@/lib/content";
export async function GET(req: NextRequest) {
  const p = await me(); if (!p) return new Response("Log in first", { status: 401 });
  const m = req.nextUrl.searchParams.get("m") ?? "", all = !/^\d{4}-\d{2}$/.test(m), rows = await q("select b.*, l.name area from booking b left join levy l on l.id = b.levy_id where person_id = $1 and ($2 or to_char(arrival,'YYYY-MM') = $3) order by arrival, b.id", [p.id, all, m]);
  return new Response(csv([["Place", "Guest", "Booked", "Arrival", "Nights", "People", "Room price (£)", "Levy area", "Levy (£)", "How it was worked out", "Booked through", "Cancelled"], ...rows.map((b) => [b.stay, b.guest, b.booked_on, b.arrival, b.nights, b.people, (b.room_pence / 100).toFixed(2), b.area, (b.levy_pence / 100).toFixed(2), b.how, b.source, b.cancelled ? "Yes" : "No"])]), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="roamola-levy-${all ? "all" : m}.csv"`, "Cache-Control": "no-store" } });
}
