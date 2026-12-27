import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import type { PoolClient } from "pg";
import { z } from "zod";
import { SITE, ip } from "@/lib/auth";
import { slugify } from "@/lib/content";
import { allow, q, tx } from "@/lib/db";
import { pictureType } from "@/lib/media";
import { no } from "@/lib/planner/api";
import { Refused, open } from "@/lib/postoque";
export const dynamic = "force-dynamic";
/** Where PostOQue sends approved articles. src/lib/postoque.ts decides who may call it. */
const MAX_PICTURE = 3_000_000, MAX_BODY = 5_000_000, REGION = "uk";
const Article = z.object({
  id: z.string().min(1).max(80), title: z.string().trim().min(1).max(140), summary: z.string().trim().min(20).max(300), body: z.string().trim().min(50).max(60_000), category: z.string().trim().max(40).default(""),
  picture: z.object({ alt: z.string().max(200).default(""), data: z.string() }).nullish(),
});
const topics = async () => (await q<{ category: string }>("select category from article where region = $1 group by category order by count(*) desc, category", [REGION])).map((r) => r.category);

async function freeSlug(c: PoolClient, title: string) {
  const base = slugify(title) || "guide";
  for (let n = 1; ; n++) { const s = n === 1 ? base : `${base}-${n}`; if (!(await c.query("select 1 from article where slug = $1", [s])).rowCount) return s; }
}
async function save(a: z.infer<typeof Article>, time: number): Promise<string> {
  if (/\[CHECK/i.test(a.body)) throw new Refused(400, "The article still has a note about something to check.");
  const bytes = a.picture ? Buffer.from(a.picture.data, "base64") : null, type = bytes && pictureType(bytes);
  if (bytes && bytes.length > MAX_PICTURE) throw new Refused(400, "The cover is over 3 MB."); if (bytes && !type) throw new Refused(400, "The cover has to be a JPG, PNG or WebP picture.");
  const known = await topics(), category = known.includes(a.category) ? a.category : "Guides", hash = createHash("sha256").update(JSON.stringify(a)).digest("hex");
  return tx(async (c) => {
    await c.query("insert into postoque_article (id) values ($1) on conflict do nothing", [a.id]);
    const sent = (await c.query("select * from postoque_article where id = $1 for update", [a.id])).rows[0], old = (await c.query("select id, slug, status from article where id = $1", [sent.article_id])).rows[0];
    if (old && old.status !== "published") throw new Refused(409, "Someone took this article off the website. Publish it again there.");
    // The same article again, or an older request arriving late: nothing to do.
    if (old && (sent.sent_hash === hash || sent.sent_at >= time)) return old.slug as string;
    const alt = a.picture?.alt ?? "", image = bytes ? `/media/${(await c.query("insert into media (name, alt, type, bytes, public) values ('PostOQue cover', $1, $2, $3, true) returning id", [alt, type, bytes])).rows[0].id}` : "/art/loch.webp", values = [a.title, a.summary, a.body, category, image, alt];
    const row = old ? (await c.query("update article set title=$1, summary=$2, body=$3, category=$4, image=$5, image_alt=$6, updated_at=now() where id=$7 returning id, slug", [...values, old.id])).rows[0]
      : (await c.query("insert into article (title, summary, body, category, image, image_alt, slug, region, status, published_at) values ($1,$2,$3,$4,$5,$6,$7,$8,'published',now()) returning id, slug", [...values, await freeSlug(c, a.title), REGION])).rows[0];
    await c.query("update postoque_article set article_id = $2, sent_hash = $3, sent_at = $4 where id = $1", [a.id, row.id, hash, time]);
    await c.query("insert into audit (action, target) values ($1, $2)", ["Published an article from PostOQue", a.title]);
    return row.slug as string;
  });
}
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? Infinity) > MAX_BODY) return no("That's too large.", 413);
  if (!(await allow(`postoque:${await ip()}`, 60, 10))) return no("Too many requests. Try again in ten minutes.", 429);
  try {
    const { message, time } = await open(Buffer.from(await req.arrayBuffer()), req.headers, SITE), action = (message as { action?: string }).action;
    if (action === "check") return Response.json({ ok: true, mode: "publish", categories: await topics(), picture: MAX_PICTURE });
    if (action !== "article") return no("That action is not known.");
    const a = Article.safeParse(message); if (!a.success) return no("The article needs a title, a summary of at least 20 characters and words.");
    const slug = await save(a.data, time); revalidatePath("/", "layout");
    return Response.json({ ok: true, status: "published", url: `${SITE}/${REGION}/guides/${slug}` });
  } catch (e) { if (e instanceof Refused) return no(e.message, e.status); console.error("postoque:", e); return no("Something went wrong. Try again.", 500); }
}
