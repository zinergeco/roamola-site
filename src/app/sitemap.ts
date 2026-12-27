import type { MetadataRoute } from "next";
import { SITE } from "@/lib/auth";
import { q } from "@/lib/db";
import { TOOLS } from "@/lib/tools";
import { PLACES } from "@/lib/places";
import { KINDS } from "@/lib/kinds";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string, d?: Date) => ({ url: `${SITE}/uk${p}`, ...(d ? { lastModified: d } : {}) });
  const [posts, free, lists, areas] = await Promise.all([q("select slug, updated_at from article where status = 'published' and region = 'uk'"), q("select slug, updated_at from magnet where published and region = 'uk'"), q("select l.slug, l.kind, l.updated_at from listing l join area a on a.key = l.kind where l.status = 'approved' and a.state = 'open' and l.region = 'uk'"), q("select key from area where state <> 'hidden'")]);
  const path = (k: string) => KINDS.find((x) => x.key === k)?.path;
  return [u(""), u("/plan"), u("/tools"), ...TOOLS.map((t) => u(`/tools/${t.slug}`)), u("/places"), ...PLACES.map((p) => u(`/places/${p.slug}`)), u("/guides"), ...posts.map((p) => u(`/guides/${p.slug}`, p.updated_at)), u("/free"), ...free.map((p) => u(`/free/${p.slug}`, p.updated_at)), ...areas.map((a) => u(`/${path(a.key)}`)), ...lists.map((l) => u(`/${path(l.kind)}/${l.slug}`, l.updated_at)), u("/for-business"), u("/grow"), u("/how-we-earn"), u("/contact"), u("/privacy"), u("/terms")];
}
