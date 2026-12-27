import { NextRequest } from "next/server";
import { audit, me } from "@/lib/auth";
import { q } from "@/lib/db";
import { csv } from "@/lib/content";
export async function GET(req: NextRequest) {
  const p = await me(); if (p?.role !== "admin") return new Response("Not allowed", { status: 403 });
  const rows = await q("select * from lead where ($1='' or kind=$1) order by created_at desc", [req.nextUrl.searchParams.get("kind") ?? ""]); await audit(p, "Downloaded leads", `${rows.length}`);
  return new Response(csv([["Date", "Type", "Source", "Name", "Business", "Email", "Phone", "Website", "Wants", "Message", "Marketing emails allowed", "Status", "Worth (£)", "Notes"], ...rows.map((l) => [l.created_at.toISOString().slice(0, 10), l.kind, l.source, l.name, l.business, l.email, l.phone, l.website, l.wants.join("; "), l.message, l.marketing ? "Yes" : "No", l.status, l.value_pence === null ? "" : (l.value_pence / 100).toFixed(2), l.notes])]), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="roamola-leads.csv"', "Cache-Control": "no-store" } });
}
