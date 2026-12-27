import { one } from "@/lib/db";
import { me } from "@/lib/auth";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id); if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });
  const m = await one<{ bytes: Buffer; type: string; public: boolean; person_id: number | null }>("select bytes, type, public, person_id from media where id = $1", [id]); if (!m) return new Response("Not found", { status: 404 });
  if (!m.public) { const p = await me(); if (!p || (p.id !== m.person_id && p.role === "member")) return new Response("Not found", { status: 404 }); }
  return new Response(new Uint8Array(m.bytes), { headers: { "Content-Type": m.type, "Cache-Control": m.public ? "public, max-age=604800" : "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'" } });
}
