import Link from "next/link";
import { notFound } from "next/navigation";
import { Account } from "@/components/account-shell";
import { Field } from "@/components/ui";
import { Form } from "@/components/forms";
import { AiDraft } from "@/components/ai-draft";
import { deleteListing, saveListing } from "@/app/actions/account";
import { needMember } from "@/lib/auth";
import { aiOn } from "@/lib/ai";
import { one } from "@/lib/db";
import { KINDS } from "@/lib/kinds";
export const metadata = { title: "Edit listing", robots: "noindex" };
type L = { id: number; kind: string; title: string; place: string; summary: string; body: string; price: string; website: string; details: Record<string, string>; status: string; image_id: number | null; review_note: string };
export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ kind?: string; saved?: string }> }) {
  const p = await needMember(), { id } = await params, s = await searchParams, l = id === "new" ? null : await one<L>("select * from listing where id = $1 and owner_id = $2", [Number(id) || 0, p.id]); if (id !== "new" && !l) notFound();
  const k = KINDS.find((x) => x.key === (l?.kind ?? s.kind)); if (!k) notFound();
  return <Account at="/account/listings"><Link href="/account/listings">My listings</Link><h1>{l ? l.title : `List a ${k.one}`}</h1>{s.saved && <p className="msg" role="status">Draft saved.</p>}{l?.review_note && <p className="msg bad">{l.review_note}</p>}{l?.status === "approved" && <p className="msg info">This is live. Saving a change takes it off the site until we&apos;ve checked it again.</p>}
    <div className="box"><Form action={saveListing} submit="Save"><input type="hidden" name="id" value={l?.id ?? ""} /><input type="hidden" name="kind" value={k.key} />
      <div className="grid f"><Field id="title" label="Name" defaultValue={l?.title} required maxLength={90} /><Field id="place" label={k.key === "service" ? "Where you're based" : "Town or area"} defaultValue={l?.place} required maxLength={90} /></div>
      <Field id="summary" label="One-line summary" hint="What it is and who it suits. Up to 220 characters." defaultValue={l?.summary} maxLength={220} /><div className="grid f"><Field id="price" label={k.price} hint="Include every compulsory charge" defaultValue={l?.price} maxLength={60} /><Field id="website" label="Website (optional)" hint="Your own page, not a booking site" defaultValue={l?.website} maxLength={200} inputMode="url" /></div>
      <div className="grid big">{k.fields.map((f) => <Field key={f.key} id={`d_${f.key}`} label={`${f.label}${f.private ? " (private)" : ""}`} hint={f.hint} defaultValue={l?.details[f.key]} maxLength={300} />)}</div>
      <div className="field"><label htmlFor="body">Description</label><textarea id="body" name="body" defaultValue={l?.body} maxLength={4000} style={{ minHeight: 190 }} /></div>{aiOn() && <AiDraft job="listing" from={["title", "place", "summary", "price", ...k.fields.filter((f) => !f.private).map((f) => `d_${f.key}`), "body"]} into="body" label="Draft it from my facts" />}
      <div className="field"><label htmlFor="picture">Photo <span className="hint">(JPG, PNG or WebP, up to 3 MB)</span></label>{l?.image_id && <img src={`/media/${l.image_id}`} alt="Current photo" style={{ maxWidth: 260, borderRadius: 10 }} />}<input id="picture" name="picture" type="file" accept="image/jpeg,image/png,image/webp" /></div>
      <label className="check"><input type="checkbox" name="then" value="send" />Send this for checking when I save</label><label className="check"><input type="checkbox" name="true" />These details are true and I have the right to offer this</label></Form></div>
    {l && <div className="box"><h2>Delete this listing</h2><p className="txt">This also deletes its enquiries. You can&apos;t undo it.</p><Form action={deleteListing} submit="Delete listing" kind="s" confirm={`Delete ${l.title} and its enquiries for good?`}><input type="hidden" name="id" value={l.id} /></Form></div>}</Account>;
}
