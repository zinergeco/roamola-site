import Link from "next/link";
import { Admin } from "@/components/admin-shell";
import { Chip } from "@/components/ui";
import { needStaff } from "@/lib/auth";
import { q } from "@/lib/db";
export const metadata = { title: "Free guides", robots: "noindex" };
export default async function Magnets() { await needStaff("editor"); const l = await q<{ id: number; title: string; published: boolean; n: number; m: number }>("select m.*, (select count(*) from lead where kind='magnet' and source=m.slug) n, (select count(*) from lead where kind='magnet' and source=m.slug and marketing) m from magnet m order by id"); return <Admin at="/admin/free" editor><div className="row between"><h1>Free guides</h1><Link className="btn" href="/admin/free/new">Add a guide</Link></div><p className="txt">People give their email to open one. Each becomes a lead.</p><section className="box"><table className="cards"><thead><tr><th>Guide</th><th>Leads</th><th>Agreed to marketing</th><th>Status</th></tr></thead><tbody>{l.map((x) => <tr key={x.id}><th scope="row"><Link href={`/admin/free/${x.id}`}>{x.title}</Link></th><td data-l="Leads">{x.n}</td><td data-l="Agreed to marketing">{x.m}</td><td data-l="Status"><Chip k={x.published ? "ok" : ""}>{x.published ? "Live" : "Draft"}</Chip></td></tr>)}</tbody></table></section></Admin>; }
