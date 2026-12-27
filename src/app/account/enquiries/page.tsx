import { Account } from "@/components/account-shell";
import { Chip } from "@/components/ui";
import { Form, CopyButton } from "@/components/forms";
import { AiDraft } from "@/components/ai-draft";
import { setEnquiry } from "@/app/actions/account";
import { needMember } from "@/lib/auth";
import { aiOn } from "@/lib/ai";
import { q } from "@/lib/db";
import { day } from "@/lib/calc";
export const metadata = { title: "Enquiries", robots: "noindex" };
const S: Record<string, [string, string]> = { new: ["warn", "New"], replied: ["info", "Replied"], booked: ["ok", "Booked"], closed: ["", "Closed"] };
export default async function Enquiries() {
  const p = await needMember(), list = await q<{ id: number; title: string; price: string; summary: string; name: string; email: string; phone: string; dates: string; people: number | null; message: string; status: string; created_at: Date }>("select e.*, l.title, l.price, l.summary from enquiry e join listing l on l.id = e.listing_id where l.owner_id = $1 order by (e.status = 'new') desc, e.created_at desc limit 200", [p.id]);
  return <Account at="/account/enquiries"><h1>Enquiries</h1>{!list.length && <div className="box"><p className="txt">Messages from your pages appear here. You reply from your own email.</p></div>}{list.map((e) => <section className="box" key={e.id}><div className="row between"><h2>{e.name}</h2><Chip k={S[e.status]![0]}>{S[e.status]![1]}</Chip></div><p className="small">{e.title}. {day(e.created_at)}{e.dates && `. Dates: ${e.dates}`}{e.people ? `. ${e.people} people` : ""}</p><p style={{ whiteSpace: "pre-line" }}>{e.message}</p><div className="row"><a className="btn" href={`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(`Your enquiry about ${e.title}`)}`}>Reply by email</a>{e.phone && <a className="btn s" href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>Call {e.phone}</a>}<CopyButton text={e.email} label="Copy email address" /></div>
    {aiOn() && <details><summary style={{ cursor: "pointer", fontWeight: 700, padding: "10px 0" }}>Draft a reply</summary><div className="col"><textarea id={`r${e.id}`} aria-label="Draft reply" /><AiDraft job="reply" from={[]} into={`r${e.id}`} label="Write a draft" extra={`Listing: ${e.title}. ${e.summary} Price: ${e.price}\nGuest name: ${e.name}\nDates: ${e.dates}\nPeople: ${e.people ?? "not given"}\nMessage: ${e.message}`} /></div></details>}
    <Form action={setEnquiry} submit="Save" kind="s" className="row end"><input type="hidden" name="id" value={e.id} /><div className="field"><label htmlFor={`s${e.id}`}>Status</label><select id={`s${e.id}`} name="status" defaultValue={e.status}>{Object.entries(S).map(([v, [, t]]) => <option key={v} value={v}>{t}</option>)}</select></div></Form></section>)}</Account>;
}
