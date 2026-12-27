import { NextRequest, NextResponse } from "next/server";
import { one, q } from "@/lib/db";
import { SITE } from "@/lib/auth";
/** Counts the click, then sends the reader to the partner. Keeps the page and time only. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params, l = await one<{ id: number; url: string; live: boolean }>("select l.id, l.url, (l.active and p.status = 'active') live from affiliate_link l join programme p on p.id = l.programme_id where l.code = $1", [code]);
  if (!l?.live) return NextResponse.redirect(`${SITE}/uk/guides`, 302);
  const bot = /bot|crawl|spider|preview|slurp|facebookexternalhit|headless/i.test(req.headers.get("user-agent") ?? "bot") || req.headers.get("purpose") === "prefetch";
  if (!bot) await q("insert into affiliate_click (link_id, page) values ($1, $2)", [l.id, (req.nextUrl.searchParams.get("from") ?? "").replace(/[^a-z0-9-]/g, "").slice(0, 80)]).catch(() => null);
  return new NextResponse(null, { status: 302, headers: { Location: l.url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
