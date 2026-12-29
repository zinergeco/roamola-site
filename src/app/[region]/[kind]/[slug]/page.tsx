import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Page, Chip, Field } from "@/components/ui";
import { Form, Trap } from "@/components/forms";
import { Notice } from "@/components/lead-forms";
import { sendEnquiry } from "@/app/actions/public";
import { kindBy } from "@/lib/kinds";
import { one } from "@/lib/db";
import { me } from "@/lib/auth";
import { day } from "@/lib/calc";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ region: string; kind: string; slug: string }> };
type L = { id: number; owner_id: number; kind: string; title: string; place: string; summary: string; body: string; price: string; website: string; details: Record<string, string>; image_id: number | null; status: string; approved_at: Date | null; state: string };
const get = async (region: string, path: string, slug: string) => { const k = kindBy(path); if (!k || k.path !== path) return null; const l = await one<L>("select l.*, a.state from listing l join area a on a.key = l.kind where l.region = $1 and l.kind = $2 and l.slug = $3", [region, k.key, slug]); if (!l) return null; if (l.status === "approved" && l.state === "open") return { k, l }; const p = await me(); return p && (p.role === "admin" || p.id === l.owner_id) ? { k, l } : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { region, kind, slug } = await params, x = await get(region, kind, slug); return x ? { title: `${x.l.title}, ${x.l.place}`, description: x.l.summary, alternates: { canonical: `/${region}/${kind}/${slug}` }, ...(x.l.status !== "approved" ? { robots: "noindex" } : {}) } : {}; }
export default async function ListingPage({ params }: P) {
  const region = await regionOf(params), { kind, slug } = await params, x = await get(region, kind, slug); if (!x) notFound(); const { k, l } = x, live = l.status === "approved";
  return <Page region={region} at={k.path}><Link href={`/${region}/${k.path}`}>All {k.many.toLowerCase()}</Link><div className="split"><div className="col g24">{!live && <p className="msg info">Only you and our team can see this. It isn&apos;t live.</p>}<img src={l.image_id ? `/media/${l.image_id}` : `/art/${k.image}.webp`} alt={l.image_id ? l.title : "Illustration, not a photo of this place"} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", borderRadius: 14 }} />{!l.image_id && <p className="small">Illustration. The owner hasn&apos;t added a photo yet.</p>}<div className="col"><h1 style={{ fontSize: "clamp(30px,5vw,46px)" }}>{l.title}</h1><div className="row"><span className="txt">{l.place}</span>{live && <Chip k="ok">Read and approved by a person</Chip>}</div><p className="lead">{l.summary}</p>{l.body.split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i} style={{ whiteSpace: "pre-line" }}>{p}</p>)}</div>
    <table><tbody>{k.fields.filter((f) => !f.private && l.details[f.key]).map((f) => <tr key={f.key}><th scope="row">{f.label}</th><td>{l.details[f.key]}</td></tr>)}</tbody></table>{l.approved_at && <p className="small">Details given by the owner. Last checked by Roamola on {day(l.approved_at)}. <Link href={`/${region}/contact`}>Report a problem</Link></p>}</div>
    <aside className="box"><h2>{l.price || "Ask for a price"}</h2>{live ? <Form action={sendEnquiry} submit="Send enquiry" clear count={["generate_lead", { lead_type: "listing_enquiry", lead_source: l.kind }]}><Trap /><input type="hidden" name="listing" value={l.id} /><Field id="name" label="Your name" autoComplete="name" required maxLength={100} /><Field id="email" label="Email" type="email" autoComplete="email" required /><Field id="phone" label="Phone (optional)" type="tel" autoComplete="tel" maxLength={40} /><div className="grid f"><Field id="dates" label={k.key === "stay" ? "Dates" : "When"} maxLength={100} />{k.key !== "service" && <Field id="people" label="People" type="number" inputMode="numeric" min={1} max={500} />}</div><div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" required minLength={5} maxLength={2000} /></div><Notice region={region}>We send this to the owner so they can reply. You agree the price and pay them directly.</Notice></Form> : <p className="txt">People will contact you from here once it&apos;s live.</p>}{l.website && live && <a className="btn s" href={l.website} rel="nofollow noopener">Visit their website</a>}</aside></div></Page>;
}
