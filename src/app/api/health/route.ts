import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() { try { const r = await one<{ n: number }>("select count(*) n from migration"); return Response.json({ ok: true, version: 3, migrations: r?.n }); } catch { return Response.json({ ok: false }, { status: 503 }); } }
