import { randomBytes } from "node:crypto";
import { z } from "zod";
import { PlanSchema } from "@/lib/planner/plan";
import { body, no, ours } from "@/lib/planner/api";
import { allow, one, q } from "@/lib/db";
import { ip, sha } from "@/lib/auth";
const Ask = z.object({ plan: PlanSchema, slug: z.string().regex(/^[\w-]{20,40}$/).optional(), key: z.string().max(60).optional() });
export async function POST(req: Request) {
  if (!ours(req)) return no("Not allowed", 403); const p = Ask.safeParse(await body(req)); if (!p.success) return no("We couldn't save that. Check your stops and dates."); if (!(await allow(`save:${await ip()}`, 40, 60))) return no("You've saved a lot today. Try again in an hour.", 429);
  await q("delete from trip where expires_at < now()"); const { plan, slug, key } = p.data;
  if (slug && key) { const r = await one("update trip set plan = $3, updated_at = now(), expires_at = now() + interval '12 months' where slug = $1 and edit_hash = $2 returning slug", [slug, sha(key), JSON.stringify(plan)]); if (r) return Response.json({ slug, key }); }
  const s = randomBytes(18).toString("base64url"), k = randomBytes(18).toString("base64url"); await q("insert into trip (slug, edit_hash, plan) values ($1, $2, $3)", [s, sha(k), JSON.stringify(plan)]); return Response.json({ slug: s, key: k });
}
export async function DELETE(req: Request) {
  if (!ours(req)) return no("Not allowed", 403); const p = z.object({ slug: z.string().max(40), key: z.string().max(60) }).safeParse(await body(req, 500)); if (!p.success) return no("We can't find that trip."); if (!(await allow(`save:${await ip()}`, 40, 60))) return no("Try again in an hour.", 429);
  return (await one("delete from trip where slug = $1 and edit_hash = $2 returning slug", [p.data.slug, sha(p.data.key)])) ? Response.json({ ok: true }) : no("Only the device that saved this trip can delete it.", 403);
}
