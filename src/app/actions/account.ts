"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { allow, one, q } from "@/lib/db";
import * as A from "@/lib/auth";
import { send, emailOn } from "@/lib/email";
import { savePicture } from "@/lib/media";
import { KINDS } from "@/lib/kinds";
import { slugify } from "@/lib/content";
import { levyFor, type Levy } from "@/lib/calc";
import { NATIONS, RULES } from "@/lib/rules";
import { draft, type AiJob } from "@/lib/ai";
import type { Result } from "@/components/forms";
const str = (d: FormData, k: string, max = 200) => { const v = d.get(k); return typeof v === "string" ? v.trim().slice(0, max) : ""; };
const first = (e: z.ZodError) => e.issues[0]?.message ?? "Check the form and try again.";
const email = z.email("Enter an email address like name@example.com.").max(200).transform((v) => v.toLowerCase());
const password = z.string().min(10, "Use at least 10 characters for your password.").max(200);
const DAY = /^\d{4}-\d{2}-\d{2}$/, realDay = (v: string) => DAY.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

export async function signUp(_: Result, d: FormData): Promise<Result> {
  if (d.get("company_fax")) return { error: "Try again." };
  const p = z.object({ name: z.string().trim().min(1, "Enter your name.").max(100), email, password, business: z.string().trim().max(150).default("") }).safeParse(Object.fromEntries(d)); if (!p.success) return { error: first(p.error) };
  if (!(await allow(`signup:${await A.ip()}`, 6, 60))) return { error: "Too many tries. Wait an hour." };
  const row = await one<{ id: number }>("insert into person (name, email, password_hash, business) values ($1,$2,$3,$4) on conflict (email) do nothing returning id", [p.data.name, p.data.email, await A.hashPassword(p.data.password), p.data.business]);
  if (!row) return { error: "There's already an account with that email. Log in instead." };
  await A.signIn(row.id); redirect("/account");
}
const DUMMY = "00".repeat(16) + ":" + "00".repeat(64);
export async function logIn(_: Result, d: FormData): Promise<Result> {
  const e = str(d, "email").toLowerCase(), pw = String(d.get("password") ?? "").slice(0, 200);
  if (!(await allow(`login:${await A.ip()}`, 20, 15)) || !(await allow(`login:${e}`, 10, 15))) return { error: "Too many tries. Wait 15 minutes." };
  const p = await one<{ id: number; password_hash: string; role: string; blocked: boolean }>("select id, password_hash, role, blocked from person where email = $1", [e]), ok = await A.checkPassword(pw, p?.password_hash ?? DUMMY);
  if (!p || !ok || p.blocked) return { error: "That email and password don't match." };
  await A.signIn(p.id); redirect(p.role === "member" ? "/account" : "/admin");
}
export async function setUp(_: Result, d: FormData): Promise<Result> {
  const secret = process.env.DEV_ACCESS_PASSWORD ?? ""; if (!secret || (await one("select 1 from person where role = 'admin'"))) redirect("/login");
  if (!(await allow(`setup:${await A.ip()}`, 8, 60)) || !(await allow("setup", 30, 60))) return { error: "Too many tries. Wait an hour." };
  const a = Buffer.from(A.sha(String(d.get("code") ?? ""))), b = Buffer.from(A.sha(secret)); if (!timingSafeEqual(a, b)) return { error: "That isn't the build password." };
  const p = z.object({ name: z.string().trim().min(1, "Enter your name.").max(100), email, password }).safeParse(Object.fromEntries(d)); if (!p.success) return { error: first(p.error) };
  // Only an email nobody has used can become the first admin, so an earlier sign-up can't be taken over or promoted.
  const row = await one<{ id: number }>("insert into person (name, email, password_hash, role) select $1,$2,$3,'admin' where not exists (select 1 from person where role = 'admin') on conflict (email) do nothing returning id", [p.data.name, p.data.email, await A.hashPassword(p.data.password)]);
  if (!row) return { error: "That email already has an account. Use a different one here." };
  await A.audit({ id: row.id } as A.Person, "Created the first admin"); await A.signIn(row.id); redirect("/admin");
}
export async function forgot(_: Result, d: FormData): Promise<Result> {
  const e = str(d, "email").toLowerCase(); if (!(await allow(`forgot:${await A.ip()}`, 5, 60))) return { error: "Too many tries. Wait an hour." };
  if (!emailOn()) return { error: "Email isn't switched on yet. Use the contact page and we'll send you a reset link." };
  const p = await one<{ id: number }>("select id from person where email = $1 and not blocked", [e]); if (p) await send(e, "Reset your Roamola password", `Use this link within 24 hours:\n${await A.newLink(p.id)}\n\nIf you didn't ask for this, ignore it.`);
  return { ok: "If that email has an account, a reset link is on its way." };
}
export async function reset(_: Result, d: FormData): Promise<Result> {
  const p = password.safeParse(d.get("password")); if (!p.success) return { error: first(p.error) };
  const r = await one<{ person_id: number }>("delete from reset_link where token_hash = $1 and expires_at > now() returning person_id", [A.sha(str(d, "token"))]); if (!r) return { error: "That link has expired or been used. Ask for a new one." };
  await q("update person set password_hash = $2 where id = $1", [r.person_id, await A.hashPassword(p.data)]); await q("delete from session where person_id = $1", [r.person_id]); await A.signIn(r.person_id); redirect("/account");
}
export async function saveSettings(_: Result, d: FormData): Promise<Result> {
  const p = await A.needMember(), name = str(d, "name", 100); if (!name) return { error: "Enter your name." };
  await q("update person set name = $2, business = $3 where id = $1", [p.id, name, str(d, "business", 150)]); revalidatePath("/account", "layout"); return { ok: "Saved." };
}
export async function changePassword(_: Result, d: FormData): Promise<Result> {
  const p = await A.needMember(), next = password.safeParse(d.get("password")); if (!next.success) return { error: first(next.error) };
  if (!(await allow(`pw:${p.id}`, 8, 60))) return { error: "Too many tries. Wait an hour." };
  const row = await one<{ password_hash: string }>("select password_hash from person where id = $1", [p.id]); if (!(await A.checkPassword(String(d.get("current") ?? "").slice(0, 200), row!.password_hash))) return { error: "Your current password isn't right." };
  await q("update person set password_hash = $2 where id = $1", [p.id, await A.hashPassword(next.data)]); await q("delete from session where person_id = $1", [p.id]); await A.signIn(p.id); return { ok: "Password changed. Other devices have been logged out." };
}
export async function closeAccount(_: Result, d: FormData): Promise<Result> {
  const p = await A.needMember(); if (p.role === "admin") return { error: "An admin account can't be closed here. Ask another admin to change your role first." };
  const row = await one<{ password_hash: string }>("select password_hash from person where id = $1", [p.id]); if (!(await A.checkPassword(String(d.get("current") ?? "").slice(0, 200), row!.password_hash))) return { error: "Your password isn't right." };
  await q("delete from media where person_id = $1", [p.id]); await q("delete from person where id = $1", [p.id]); await A.signOut(); redirect("/uk");
}

export async function saveListing(_: Result, d: FormData): Promise<Result> {
  const p = await A.needMember(), id = Number(str(d, "id")) || 0, k = KINDS.find((x) => x.key === str(d, "kind")); if (!k) return { error: "Choose what you're listing." };
  const old = id ? await one<{ status: string; image_id: number | null; kind: string }>("select status, image_id, kind from listing where id = $1 and owner_id = $2", [id, p.id]) : null; if (id && (!old || old.kind !== k.key)) return { error: "We can't find that listing." };
  if (!id && (await one<{ state: string }>("select state from area where key = $1", [k.key]))?.state !== "open") return { error: "That area isn't open yet." };
  const v = { title: str(d, "title", 90), place: str(d, "place", 90), summary: str(d, "summary", 220), body: str(d, "body", 4000), price: str(d, "price", 60) }; let web = str(d, "website", 200);
  const sending = d.get("then") === "send"; if (!v.title) return { error: "Give it a name." }; if (!v.place) return { error: "Say where it is." };
  if (web && !/^https?:\/\//i.test(web)) web = `https://${web}`; if (web && (!URL.canParse(web) || !new URL(web).hostname.includes("."))) return { error: "Check the website address." };
  const details = Object.fromEntries(k.fields.map((f) => [f.key, str(d, `d_${f.key}`, 300)]));
  if (sending) { if (v.summary.length < 20) return { error: "Write a one-line summary of at least 20 characters." }; if (!v.price) return { error: "Add a price. People trust pages that show one." }; const miss = k.fields.find((f) => f.required && !details[f.key]); if (miss) return { error: `Fill in “${miss.label}”.` }; if (d.get("true") !== "on") return { error: "Tick the box to confirm the details are true." }; }
  if (!id && ((await one<{ n: number }>("select count(*) n from listing where owner_id = $1", [p.id]))!.n >= 30)) return { error: "You've reached 30 listings. Contact us to add more." };
  const pic = await savePicture(d.get("picture"), p.id, v.title, false); if (typeof pic === "string") return { error: pic };
  // Any change takes a live listing off the site until it's checked again.
  const status = sending ? "pending" : "draft", args = [v.title, v.place, v.summary, v.body, v.price, web, JSON.stringify(details), status];
  if (id) { await q("update listing set title=$3, place=$4, summary=$5, body=$6, price=$7, website=$8, details=$9, status=$10, review_note='', image_id=coalesce($11, image_id), updated_at=now() where id=$1 and owner_id=$2", [id, p.id, ...args, pic]); await q("update media set public=false where id = (select image_id from listing where id = $1)", [id]); if (pic && old?.image_id) await q("delete from media where id = $1 and person_id = $2", [old.image_id, p.id]); }
  else { const base = slugify(`${v.title} ${v.place}`) || k.key, clash = await one("select 1 from listing where slug = $1", [base]); const r = await one<{ id: number }>("insert into listing (owner_id, kind, slug, title, place, summary, body, price, website, details, status, image_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id", [p.id, k.key, clash ? `${base}-${Date.now().toString(36)}` : base, ...args, pic]); if (sending) await tellTeam(v.title); redirect(sending ? "/account/listings?sent=1" : `/account/listings/${r!.id}?saved=1`); }
  revalidatePath("/account", "layout"); if (sending) { await tellTeam(v.title); redirect("/account/listings?sent=1"); }
  return { ok: old?.status === "approved" ? "Saved as a draft. It's off the site until you send it for checking." : "Draft saved." };
}
const tellTeam = async (t: string) => { if (process.env.LEADS_EMAIL) await send(process.env.LEADS_EMAIL, `Listing to check: ${t}`, `${A.SITE}/admin/listings`); };
export async function deleteListing(_: Result, d: FormData): Promise<Result> { const p = await A.needMember(), l = await one<{ image_id: number | null }>("delete from listing where id = $1 and owner_id = $2 returning image_id", [Number(d.get("id")), p.id]); if (l?.image_id) await q("delete from media where id = $1 and person_id = $2", [l.image_id, p.id]); redirect("/account/listings"); }
export async function setEnquiry(_: Result, d: FormData): Promise<Result> { const p = await A.needMember(), s = str(d, "status"); if (!["new", "replied", "booked", "closed"].includes(s)) return { error: "Choose a status." }; await q("update enquiry e set status = $3 from listing l where e.id = $1 and l.id = e.listing_id and l.owner_id = $2", [Number(d.get("id")), p.id, s]); revalidatePath("/account", "layout"); return { ok: "Saved." }; }

export async function addBooking(_: Result, d: FormData): Promise<Result> {
  const p = await A.needMember(), v = z.object({ stay: z.string().trim().min(1, "Name the place.").max(90), guest: z.string().trim().min(1, "Add a first name or booking number.").max(60), arrival: z.string().refine(realDay, "Choose the arrival date."), nights: z.coerce.number().int().min(1, "Enter 1 to 365 nights.").max(365, "Enter 1 to 365 nights."), people: z.coerce.number().int().min(1, "Enter how many people.").max(500), room: z.coerce.number({ error: "Enter the room price." }).min(0).max(1_000_000), booked_on: z.string().default(""), levy: z.coerce.number().int().default(0), source: z.string().max(40).default("Direct") }).safeParse(Object.fromEntries(d)); if (!v.success) return { error: first(v.error) };
  const x = v.data; if (x.booked_on && !realDay(x.booked_on)) return { error: "Check the date booked." };
  const l = x.levy ? await one<Levy>("select * from levy where id = $1 and live", [x.levy]) : null; if (x.levy && !l) return { error: "Choose a levy area from the list." };
  const lower = d.get("lower") === "on", r = l ? levyFor(l, { nights: x.nights, roomTotal: x.room, people: x.people, arrival: x.arrival, bookedOn: x.booked_on || undefined, lower }) : { amount: 0, how: "No levy area chosen." };
  await q("insert into booking (person_id, stay, guest, arrival, nights, people, room_pence, booked_on, lower, levy_id, levy_pence, how, source) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)", [p.id, x.stay, x.guest, x.arrival, x.nights, x.people, Math.round(x.room * 100), x.booked_on || null, lower, l?.id ?? null, Math.round(r.amount * 100), r.how, x.source]);
  revalidatePath("/account", "layout"); return { ok: `Added. Levy: £${r.amount.toFixed(2)}. ${r.how}` };
}
export async function cancelBooking(_: Result, d: FormData): Promise<Result> { const p = await A.needMember(); await q("update booking set cancelled = not cancelled where id = $1 and person_id = $2", [Number(d.get("id")), p.id]); revalidatePath("/account", "layout"); return null; }
export async function saveHost(_: Result, d: FormData): Promise<Result> { const p = await A.needMember(), n = str(d, "nation"); if (!NATIONS.includes(n)) return { error: "Choose a nation." }; await q("insert into host_profile (person_id, nation, london, gas, whole_place) values ($1,$2,$3,$4,$5) on conflict (person_id) do update set nation=$2, london=$3, gas=$4, whole_place=$5", [p.id, n, d.get("london") === "on", d.get("gas") === "on", d.get("whole") === "on"]); revalidatePath("/account", "layout"); return { ok: "Checklist updated." }; }
export async function saveCheck(_: Result, d: FormData): Promise<Result> { const p = await A.needMember(), rule = str(d, "rule"), due = str(d, "due"); if (!RULES.some((r) => r.key === rule)) return { error: "We can't find that rule." }; if (due && !realDay(due)) return { error: "Check the date." }; await q("insert into host_check (person_id, rule, done, due, note) values ($1,$2,$3,$4,$5) on conflict (person_id, rule) do update set done=$3, due=$4, note=$5, updated_at=now()", [p.id, rule, d.get("done") === "on", due || null, str(d, "note", 300)]); revalidatePath("/account", "layout"); return { ok: "Saved." }; }
export async function aiDraft(job: AiJob, facts: string) { const p = await A.needMember(); if (job === "article" && p.role === "member") return { error: "You can't do that." }; if (typeof facts !== "string" || facts.trim().length < 20) return { error: "Add a few facts first." }; if (!(await allow(`ai:${p.id}`, 20, 1440)) || !(await allow("ai:all", 300, 1440))) return { error: "Today's AI limit has been reached. Try again tomorrow." }; return draft(job, facts); }
