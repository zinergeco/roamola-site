import { q } from "./db";
import { affiliateCodes, render, type Offer } from "./content";
import { toolMap } from "./tools";
export type Article = { id: number; region: string; slug: string; title: string; summary: string; body: string; category: string; image: string; image_alt: string; sources: string; status: "draft" | "published"; published_at: Date | null; updated_at: Date };
export async function offersFor(md: string) { const c = affiliateCodes(md); return new Map((c.length ? await q<Offer>("select l.code, l.name, l.blurb, l.button, p.name programme from affiliate_link l join programme p on p.id = l.programme_id where l.code = any($1) and l.active and p.status = 'active'", [c]) : []).map((o) => [o.code, o])); }
export async function toHtml(md: string, region: string, page = "") {
  const offers = await offersFor(md), free = new Map((await q<{ slug: string; title: string; summary: string }>("select slug, title, summary from magnet where published and region = $1", [region])).map((m) => [m.slug, m]));
  return { html: render(md, { offers, free, tools: toolMap(), base: `/${region}`, page }), paid: offers.size > 0 };
}
export const minutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220));
