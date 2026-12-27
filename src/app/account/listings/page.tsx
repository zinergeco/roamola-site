import Link from "next/link";
import { Account } from "@/components/account-shell";
import { Chip } from "@/components/ui";
import { needMember } from "@/lib/auth";
import { q } from "@/lib/db";
import { KINDS, kindBy } from "@/lib/kinds";
export const metadata = { title: "My listings", robots: "noindex" };
const STATUS: Record<string, [string, string]> = { draft: ["", "Draft"], pending: ["info", "Being checked"], approved: ["ok", "Live"], rejected: ["bad", "Needs changes"] };
export default async function Listings({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const p = await needMember(), list = await q<{ id: number; title: string; kind: string; slug: string; status: string; review_note: string; n: number }>("select l.*, (select count(*) from enquiry e where e.listing_id = l.id) n from listing l where owner_id = $1 order by updated_at desc", [p.id]), open = new Set((await q<{ key: string }>("select key from area where state = 'open'")).map((a) => a.key));
  return <Account at="/account/listings"><h1>My listings</h1>{(await searchParams).sent && <p className="msg" role="status">Sent for checking. We&apos;ll show it on the site once a person has approved it.</p>}
    {list.map((l) => <section className="box" key={l.id}><div className="row between"><div><h2>{l.title}</h2><span className="small">{kindBy(l.kind)?.many}. {l.n} {l.n === 1 ? "enquiry" : "enquiries"}</span></div><Chip k={STATUS[l.status]![0]}>{STATUS[l.status]![1]}</Chip></div>{l.review_note && <p className="msg bad">{l.review_note}</p>}<div className="row"><Link className="btn s mini" href={`/account/listings/${l.id}`}>Edit</Link><Link className="btn q mini" href={`/uk/${kindBy(l.kind)?.path}/${l.slug}`}>{l.status === "approved" ? "See it live" : "Preview"}</Link></div></section>)}
    <section className="box"><h2>{list.length ? "Add another" : "What would you like to list?"}</h2><div className="row">{KINDS.filter((k) => open.has(k.key)).map((k) => <Link key={k.key} className="btn" href={`/account/listings/new?kind=${k.key}`}>List a {k.one}</Link>)}</div></section></Account>;
}
