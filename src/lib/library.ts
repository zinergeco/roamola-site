import { q } from "./db";
import { TOOLS } from "./tools";
const ART: [string, string][] = [["loch", "Loch and mountains"], ["castle", "City at dusk"], ["harbour", "Harbour"], ["light", "Lighthouse"], ["viaduct", "Train on a viaduct"], ["hotel", "Country hotel"], ["camp", "Group camp"], ["city", "Modern city"], ["terrace", "Venue terrace"], ["cove", "Beach"]];
export async function library() {
  const [l, g, m] = await Promise.all([q<{ code: string; name: string; p: string; status: string; active: boolean }>("select l.code, l.name, l.active, p.name p, p.status from affiliate_link l join programme p on p.id=l.programme_id order by l.name"), q<{ slug: string; title: string }>("select slug, title from magnet where published order by title"), q<{ id: number; alt: string }>("select id, alt from media where public and id not in (select image_id from listing where image_id is not null) order by id desc limit 60")]);
  return { links: l.map((x) => ({ code: x.code, name: x.name, note: `${x.p}${x.status === "active" && x.active ? "" : ", off for now"}` })), tools: TOOLS.map((t) => ({ code: t.slug as string, name: t.title as string, note: "" })), guides: g.map((x) => ({ code: x.slug, name: x.title, note: "" })), pictures: [...m.map((x) => ({ code: `/media/${x.id}`, name: x.alt, note: "" })), ...ART.map(([f, n]) => ({ code: `/art/${f}.webp`, name: n, note: "" }))] };
}
