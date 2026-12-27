import Link from "next/link";
import { notFound } from "next/navigation";
import { Admin } from "@/components/admin-shell";
import { Form } from "@/components/forms";
import { reviewListing } from "@/app/actions/admin";
import { needStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import { kindBy } from "@/lib/kinds";
export const metadata = { title: "Check a listing", robots: "noindex" };
export default async function Review({ params }: { params: Promise<{ id: string }> }) {
  await needStaff(); const l = await one("select l.*, to_char(l.updated_at,'YYYYMMDDHH24MISSUS') v, p.name owner, p.email, p.business from listing l join person p on p.id=l.owner_id where l.id=$1 and l.status<>'draft'", [Number((await params).id) || 0]); if (!l) notFound(); const k = kindBy(l.kind)!;
  const h = <><input type="hidden" name="id" value={l.id} /><input type="hidden" name="v" value={l.v} /></>;
  return <Admin at="/admin/listings"><Link href="/admin/listings">All listings</Link><h1>{l.title}</h1><div className="split"><section className="box">{l.image_id && <img src={`/media/${l.image_id}`} alt="Photo sent by the owner" style={{ borderRadius: 10 }} />}<table><tbody>{[["Type", k.many], ["Place", l.place], ["Summary", l.summary], ["Price", l.price], ["Website", l.website], ...k.fields.map((f) => [f.label + (f.private ? " (private)" : ""), l.details[f.key]]), ["Owner", `${l.owner} ${l.business ? `(${l.business})` : ""} ${l.email}`]].map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b || "Not given"}</td></tr>)}</tbody></table><p style={{ whiteSpace: "pre-line" }}>{l.body}</p></section>
    <div className="col g24"><section className="box"><h2>Approve</h2><ul className="col g8 txt" style={{ paddingLeft: 20 }}><li>The business is real and this person runs it</li><li>The price includes every compulsory charge</li><li>Licence, registration or insurance details look right</li><li>The photo is theirs and shows this place</li></ul><Form action={reviewListing} submit="Approve and show it">{h}<input type="hidden" name="answer" value="approve" /><label className="check"><input type="checkbox" name="read" />I&apos;ve checked these</label></Form></section><section className="box"><h2>{l.status === "approved" ? "Take it off the site" : "Send it back"}</h2><Form action={reviewListing} submit="Send back" kind="s">{h}<input type="hidden" name="answer" value="reject" /><div className="field"><label htmlFor="note">What needs to change?</label><textarea id="note" name="note" maxLength={600} /></div></Form></section></div></div></Admin>;
}
