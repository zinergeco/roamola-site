import Link from "next/link";
import { Admin } from "@/components/admin-shell";
import { Chip, Field } from "@/components/ui";
import { Form } from "@/components/forms";
import { addPicture } from "@/app/actions/admin";
import { needStaff } from "@/lib/auth";
import { q } from "@/lib/db";
import { day } from "@/lib/calc";
import { affiliateCodes } from "@/lib/content";
export const metadata = { title: "Articles", robots: "noindex" };
export default async function Articles() {
  await needStaff("editor"); const list = await q<{ id: number; title: string; status: string; category: string; body: string; updated_at: Date; clicks: number }>("select a.*, (select count(*) from affiliate_click c where c.page=a.slug and c.at > now() - interval '30 days') clicks from article a order by updated_at desc"), pics = await q<{ id: number; alt: string }>("select id, alt from media where public and id not in (select image_id from listing where image_id is not null) order by id desc limit 24");
  return <Admin at="/admin/articles" editor><div className="row between"><h1>Articles</h1><Link className="btn" href="/admin/articles/new">Write an article</Link></div><section className="box"><table className="cards"><thead><tr><th>Title</th><th>Topic</th><th>Commission links</th><th>Clicks, 30 days</th><th>Changed</th><th>Status</th></tr></thead><tbody>{list.map((a) => <tr key={a.id}><th scope="row"><Link href={`/admin/articles/${a.id}`}>{a.title}</Link></th><td data-l="Topic">{a.category}</td><td data-l="Commission links">{affiliateCodes(a.body).length}</td><td data-l="Clicks">{a.clicks}</td><td data-l="Changed">{day(a.updated_at)}</td><td data-l="Status"><Chip k={a.status === "published" ? "ok" : ""}>{a.status === "published" ? "Live" : "Draft"}</Chip></td></tr>)}</tbody></table></section>
    <section className="box"><h2>Pictures</h2><Form action={addPicture} submit="Add picture" clear><div className="grid f"><div className="field"><label htmlFor="picture">Picture <span className="hint">(up to 3 MB)</span></label><input id="picture" name="picture" type="file" accept="image/jpeg,image/png,image/webp" required /></div><Field id="alt" label="What it shows" maxLength={200} required /></div></Form>{pics.length > 0 && <div className="grid sm">{pics.map((p) => <figure key={p.id}><img src={`/media/${p.id}`} alt={p.alt} loading="lazy" style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 10 }} /><figcaption className="small">{p.alt}</figcaption></figure>)}</div>}</section></Admin>;
}
