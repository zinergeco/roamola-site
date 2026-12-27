import Link from "next/link";
import { Admin } from "@/components/admin-shell";
import { Chip } from "@/components/ui";
import { needStaff } from "@/lib/auth";
import { q } from "@/lib/db";
import { day } from "@/lib/calc";
import { kindBy } from "@/lib/kinds";
export const metadata = { title: "Listings to check", robots: "noindex" };
const S: Record<string, [string, string]> = { draft: ["", "Draft"], pending: ["warn", "To check"], approved: ["ok", "Live"], rejected: ["bad", "Sent back"] };
export default async function Queue() { await needStaff(); const l = await q<{ id: number; title: string; kind: string; place: string; status: string; owner: string; updated_at: Date }>("select l.*, p.email owner from listing l join person p on p.id=l.owner_id where l.status <> 'draft' order by (l.status='pending') desc, l.updated_at desc limit 200"); return <Admin at="/admin/listings"><h1>Listings to check</h1><section className="box">{l.length ? <table className="cards"><thead><tr><th>Name</th><th>Type</th><th>Owner</th><th>Changed</th><th>Status</th></tr></thead><tbody>{l.map((x) => <tr key={x.id}><th scope="row"><Link href={`/admin/listings/${x.id}`}>{x.title}</Link></th><td data-l="Type">{kindBy(x.kind)?.many}</td><td data-l="Owner">{x.owner}</td><td data-l="Changed">{day(x.updated_at)}</td><td data-l="Status"><Chip k={S[x.status]![0]}>{S[x.status]![1]}</Chip></td></tr>)}</tbody></table> : <p className="txt">Nobody has sent a listing yet.</p>}</section></Admin>; }
