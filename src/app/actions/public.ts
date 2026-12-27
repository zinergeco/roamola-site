"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { allow, one, q } from "@/lib/db";
import { ip, sha, SITE } from "@/lib/auth";
import { send } from "@/lib/email";
import { KINDS } from "@/lib/kinds";
import { REGIONS } from "@/lib/region";
import type { Result } from "@/components/forms";
const s = (max: number) => z.string().trim().max(max, "That's too long.").default("");
const email = z.email("Enter an email address like name@example.com.").max(200).transform((v) => v.toLowerCase());
const region = z.enum(Object.keys(REGIONS) as [string, ...string[]]).catch("uk");
const first = (e: z.ZodError) => e.issues[0]?.message ?? "Check the form and try again.";
const SLOW = "You've sent several already. Try again in an hour.";
const alertTeam = async (subject: string, text: string, reply: string) => { const to = process.env.LEADS_EMAIL; if (to) await send(to, subject, `${text}\n\nOpen it: ${SITE}/admin/leads`, reply); };

export async function sendLead(_: Result, d: FormData): Promise<Result> {
  if (d.get("company_fax")) return { ok: "Thank you." };
  const p = z.object({ kind: z.enum(["agency", "interest", "contact"]), region, source: s(80), name: s(100), email, phone: s(40), business: s(150), website: s(200), message: s(3000) }).safeParse(Object.fromEntries([...d].filter(([, v]) => typeof v === "string")));
  if (!p.success) return { error: first(p.error) };
  const v = p.data, wants = d.getAll("wants").map(String).filter((w) => w.length < 60).slice(0, 12);
  if (v.kind !== "interest" && !v.name) return { error: "Enter your name." };
  if (v.kind === "contact" && !v.message) return { error: "Write your message." };
  if (!(await allow(`lead:${await ip()}`, 6, 60))) return { error: SLOW };
  const consent = v.kind === "agency" ? "Asked Zinerge, the agency that owns Roamola, to contact them about this request." : v.kind === "interest" ? "Asked to be told about this area." : "Asked Roamola a question.";
  await q("insert into lead (region, source, kind, name, email, phone, business, website, message, wants, marketing, consent) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)", [v.region, v.source, v.kind, v.name, v.email, v.phone, v.business, v.website, v.message, wants, d.get("marketing") === "on", consent]);
  await alertTeam(`New ${v.kind} lead: ${v.business || v.name || v.email}`, `${v.name}\n${v.email} ${v.phone}\n${v.website}\n${wants.join(", ")}\n\n${v.message}`, v.email);
  return { ok: v.kind === "agency" ? "Thank you. Zinerge has your request and will reply by email." : v.kind === "interest" ? "You're on the list. We'll email you when there's news." : "Thank you. We've got your message." };
}

export async function getMagnet(_: Result, d: FormData): Promise<Result> {
  if (d.get("company_fax")) return { ok: "Thank you." };
  const p = z.object({ slug: s(100), region, email, name: s(100), business: s(150) }).safeParse(Object.fromEntries([...d].filter(([, v]) => typeof v === "string")));
  if (!p.success) return { error: first(p.error) };
  const v = p.data, m = await one<{ slug: string; title: string }>("select slug, title from magnet where slug = $1 and region = $2 and published", [v.slug, v.region]);
  if (!m) return { error: "That guide isn't available any more." };
  if (!(await allow(`magnet:${await ip()}`, 12, 60))) return { error: SLOW };
  await q("insert into lead (region, source, kind, name, email, business, marketing, consent) values ($1,$2,'magnet',$3,$4,$5,$6,$7)", [v.region, m.slug, v.name, v.email, v.business, d.get("marketing") === "on", d.get("marketing") === "on" ? "Got the guide and agreed to emails with tips and offers from Roamola and Zinerge." : "Got the guide. Did not agree to marketing emails."]);
  const url = `/${v.region}/free/${m.slug}/read?k=${sha(`guide:${m.slug}`).slice(0, 16)}`;
  await send(v.email, m.title, `Here's your guide: ${SITE}${url}\n\nYou asked for this at roamola.com.`);
  redirect(url);
}

export async function sendEnquiry(_: Result, d: FormData): Promise<Result> {
  if (d.get("company_fax")) return { ok: "Thank you." };
  const p = z.object({ listing: z.coerce.number().int(), name: z.string().trim().min(1, "Enter your name.").max(100), email, phone: s(40), dates: s(100), people: z.coerce.number().int().min(0).max(500).catch(0), message: z.string().trim().min(5, "Write a short message.").max(2000) }).safeParse(Object.fromEntries([...d].filter(([, v]) => typeof v === "string")));
  if (!p.success) return { error: first(p.error) };
  const v = p.data, l = await one<{ title: string; email: string; kind: string }>("select l.title, p.email, l.kind from listing l join person p on p.id = l.owner_id join area a on a.key = l.kind where l.id = $1 and l.status = 'approved' and a.state = 'open' and not p.blocked", [v.listing]);
  if (!l) return { error: "This page isn't taking enquiries any more." };
  if (!(await allow(`enq:${await ip()}`, 8, 60))) return { error: SLOW };
  await q("insert into enquiry (listing_id, name, email, phone, dates, people, message, consent) values ($1,$2,$3,$4,$5,$6,$7,$8)", [v.listing, v.name, v.email, v.phone, v.dates, v.people || null, v.message, `Asked for these details to be sent to the owner of ${l.title}.`]);
  await send(l.email, `New enquiry for ${l.title}`, `${v.name} wrote:\n\n${v.message}\n\nDates: ${v.dates || "not given"}\nPeople: ${v.people || "not given"}\nEmail: ${v.email}\nPhone: ${v.phone || "not given"}\n\nReply to this email, or open ${SITE}/account/enquiries`, v.email);
  const k = KINDS.find((x) => x.key === l.kind); return { ok: `Sent. The ${k?.key === "stay" ? "owner" : "business"} will reply to ${v.email}.` };
}
