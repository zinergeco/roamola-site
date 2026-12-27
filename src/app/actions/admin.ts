"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { one, q } from "@/lib/db";
import { audit, needStaff, newLink } from "@/lib/auth";
import { send } from "@/lib/email";
import { savePicture } from "@/lib/media";
import { slugify } from "@/lib/content";
import { toHtml } from "@/lib/articles";
import { NEEDS_ADVICE } from "@/lib/kinds";
import type { Result } from "@/components/forms";
const str = (d: FormData, k: string, max = 200) => { const v = d.get(k); return typeof v === "string" ? v.trim().slice(0, max) : ""; };
const num = (d: FormData, k: string) => { const v = str(d, k); return v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : NaN; };
const id = (d: FormData, k = "id") => Number(str(d, k)) || 0;
const DAY = z.iso.date();
const okDay = (v: string) => DAY.safeParse(v).success;
const https = (u: string) => URL.canParse(u) && new URL(u).protocol === "https:" && new URL(u).hostname.includes(".");
const done = (msg: string): Result => { revalidatePath("/", "layout"); return { ok: msg }; };

export async function saveLead(_: Result, d: FormData): Promise<Result> { await needStaff(); const s = str(d, "status"), v = num(d, "value"); if (!["new", "contacted", "won", "lost"].includes(s)) return { error: "Choose a status." }; if (Number.isNaN(v) || (v ?? 0) < 0 || (v ?? 0) > 1e7) return { error: "Enter the value as a number." }; await q("update lead set status=$2, notes=$3, value_pence=$4 where id=$1", [id(d), s, str(d, "notes", 4000), v === null ? null : Math.round(v * 100)]); return done("Saved."); }
export async function deleteLead(_: Result, d: FormData): Promise<Result> { const p = await needStaff(); await q("delete from lead where id=$1", [id(d)]); await audit(p, "Deleted a lead", String(id(d))); return done("Deleted."); }

export async function reviewListing(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff(), yes = d.get("answer") === "approve", note = str(d, "note", 600); if (!yes && note.length < 5) return { error: "Say what needs to change, so they can fix it." };
  if (yes && d.get("read") !== "on") return { error: "Tick the box to confirm you've checked it." };
  // The version must be the one on screen: an edit made while you were reading needs a fresh look.
  const l = await one<{ title: string; image_id: number | null; email: string; slug: string }>("update listing l set status=$2, review_note=$3, approved_at=case when $4 then now() else null end from person o where l.id=$1 and o.id=l.owner_id and l.status in ('pending','approved') and to_char(l.updated_at,'YYYYMMDDHH24MISSUS')=$5 returning l.title, l.image_id, o.email, l.slug", [id(d), yes ? "approved" : "rejected", yes ? "" : note, yes, str(d, "v")]);
  if (!l) return { error: "This listing has changed since you opened it. Refresh and look again." };
  if (l.image_id) await q("update media set public=$2 where id=$1", [l.image_id, yes]);
  await audit(p, yes ? "Approved a listing" : "Sent a listing back", l.title); await send(l.email, yes ? `${l.title} is live on Roamola` : `${l.title} needs a change`, yes ? "Your listing has been checked and is now on the site." : `Please change this and send it again:\n\n${note}`);
  return done(yes ? "It's live." : "Sent back to the owner.");
}

export async function saveArticle(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff("editor"), n = id(d), title = str(d, "title", 140), summary = str(d, "summary", 300), body = str(d, "body", 60000), slug = slugify(str(d, "slug") || title), live = d.get("live") === "on"; let image = str(d, "image");
  if (!title || !slug) return { error: "Add a title." }; if (summary.length < 20) return { error: "Write a summary of at least 20 characters. Search results show it." }; if (body.length < 50) return { error: "Write the article first." };
  if (live && /\[CHECK:/i.test(body)) return { error: "The text still has a [CHECK: …] note from an AI draft. Fill it in or remove it before publishing." };
  const pic = await savePicture(d.get("picture"), p.id, str(d, "image_alt"), true); if (typeof pic === "string") return { error: pic }; if (pic) image = `/media/${pic}`; if (!/^\/(art|media)\/[\w.-]+$/.test(image)) image = "/art/loch.webp";
  if (await one("select 1 from article where slug=$1 and id<>$2", [slug, n])) return { error: "Another article uses that web address. Change it slightly." };
  const args = [slug, title, summary, body, str(d, "category", 40) || "Guides", image, str(d, "image_alt"), str(d, "sources", 4000), live ? "published" : "draft"];
  if (n) { await q("update article set slug=$2,title=$3,summary=$4,body=$5,category=$6,image=$7,image_alt=$8,sources=$9,status=$10,published_at=case when $10='published' then coalesce(published_at,now()) else published_at end,updated_at=now() where id=$1", [n, ...args]); await audit(p, live ? "Published an article" : "Saved an article draft", title); return done(live ? "Saved. It's live." : "Draft saved. It isn't on the site."); }
  const r = await one<{ id: number }>("insert into article (slug,title,summary,body,category,image,image_alt,sources,status,published_at,author_id) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,case when $9='published' then now() end,$10) returning id", [...args, p.id]); await audit(p, "Created an article", title); revalidatePath("/", "layout"); redirect(`/admin/articles/${r!.id}?saved=1`);
}
export async function deleteArticle(_: Result, d: FormData): Promise<Result> { const p = await needStaff("editor"); const a = await one<{ title: string }>("delete from article where id=$1 returning title", [id(d)]); if (a) await audit(p, "Deleted an article", a.title); revalidatePath("/", "layout"); redirect("/admin/articles"); }
export async function previewArticle(body: string) { await needStaff("editor"); return (await toHtml(String(body).slice(0, 60000), "uk", "preview")).html; }
export async function addPicture(_: Result, d: FormData): Promise<Result> { const p = await needStaff("editor"), alt = str(d, "alt"); if (!alt) return { error: "Describe the picture for people who can't see it." }; const r = await savePicture(d.get("picture"), p.id, alt, true); if (typeof r === "string") return { error: r }; if (!r) return { error: "Choose a picture." }; return done("Added. Refresh the article to insert it."); }

export async function saveProgramme(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff(), name = str(d, "name", 80), web = str(d, "website", 300), days = num(d, "cookie_days"), status = str(d, "status"); if (!name) return { error: "Name the programme." }; if (web && !https(web)) return { error: "Start the website with https://." }; if (days !== null && (!Number.isInteger(days) || days < 0 || days > 400)) return { error: "Enter the cookie length in days." }; if (!["to_apply", "applied", "active", "paused"].includes(status)) return { error: "Choose a status." };
  if (await one("select 1 from programme where lower(name)=lower($1) and id<>$2", [name, id(d)])) return { error: "You already have a programme with that name." };
  const a = [name, str(d, "category", 60), web, str(d, "commission", 100), days, str(d, "notes", 1500), status]; if (id(d)) await q("update programme set name=$2,category=$3,website=$4,commission=$5,cookie_days=$6,notes=$7,status=$8 where id=$1", [id(d), ...a]); else await q("insert into programme (name,category,website,commission,cookie_days,notes,status) values ($1,$2,$3,$4,$5,$6,$7)", a);
  await audit(p, "Saved an affiliate programme", name); return done(status === "active" ? "Saved. Its links work now." : "Saved. Its links stay off until you mark it as joined.");
}
export async function saveLink(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff(), name = str(d, "name", 100), url = str(d, "url", 2000), code = slugify(str(d, "code") || name).slice(0, 60); if (code === "out") return { error: "That short name is reserved. Try another." }; if (!name || code.length < 2) return { error: "Name the link, for example Edinburgh Castle tour." }; if (!https(url)) return { error: "Paste the full tracking link from your partner account. It must start with https://." }; if (!(await one("select 1 from programme where id=$1", [id(d, "programme")]))) return { error: "Choose a programme." };
  if (await one("select 1 from affiliate_link where code=$1 and id<>$2", [code, id(d)])) return { error: "That short name is taken. Try another." };
  if (id(d)) await q("update affiliate_link set programme_id=$2,name=$3,url=$4,blurb=$5,button=$6,active=$7 where id=$1", [id(d), id(d, "programme"), name, url, str(d, "blurb", 240), str(d, "button", 40) || "See details", d.get("active") === "on"]);
  else await q("insert into affiliate_link (programme_id,code,name,url,blurb,button) values ($1,$2,$3,$4,$5,$6)", [id(d, "programme"), code, name, url, str(d, "blurb", 240), str(d, "button", 40) || "See details"]);
  await audit(p, "Saved a commission link", name); return done("Saved. You can add it to any article now.");
}
export async function saveCommission(_: Result, d: FormData): Promise<Result> { const p = await needStaff(), m = str(d, "month"), amount = num(d, "amount"), n = num(d, "bookings") ?? 0; if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return { error: "Choose the month." }; if (amount === null || Number.isNaN(amount) || amount < 0 || amount > 1e7) return { error: "Enter the amount in pounds." }; if (!Number.isInteger(n) || n < 0) return { error: "Enter the number of bookings." }; if (!(await one("select 1 from programme where id=$1", [id(d, "programme")]))) return { error: "Choose a programme." }; await q("insert into commission (programme_id,month,bookings,amount_pence,note) values ($1,$2,$3,$4,$5) on conflict (programme_id,month) do update set bookings=$3, amount_pence=$4, note=$5", [id(d, "programme"), `${m}-01`, n, Math.round(amount * 100), str(d, "note", 300)]); await audit(p, "Recorded commission", m); return done("Saved."); }

export async function saveMagnet(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff("editor"), n = id(d), title = str(d, "title", 140), summary = str(d, "summary", 300), body = str(d, "body", 60000), slug = slugify(str(d, "slug") || title); if (!title || !slug) return { error: "Add a title." }; if (summary.length < 10) return { error: "Add a one-line summary." }; if (body.length < 50) return { error: "Write the guide first." };
  if (await one("select 1 from magnet where slug=$1 and id<>$2", [slug, n])) return { error: "Another guide uses that web address." };
  const a = [slug, title, summary, body, str(d, "audience", 60), d.get("live") === "on"]; if (n) { await q("update magnet set slug=$2,title=$3,summary=$4,body=$5,audience=$6,published=$7,updated_at=now() where id=$1", [n, ...a]); await audit(p, "Saved a free guide", title); return done("Saved."); }
  const r = await one<{ id: number }>("insert into magnet (slug,title,summary,body,audience,published) values ($1,$2,$3,$4,$5,$6) returning id", a); revalidatePath("/", "layout"); redirect(`/admin/free/${r!.id}?saved=1`);
}
export async function saveLevy(_: Result, d: FormData): Promise<Result> {
  const p = await needStaff(), n = id(d), name = str(d, "name", 80), type = str(d, "type"), v = { rate: num(d, "rate"), lower: num(d, "lower_rate"), cap: num(d, "cap_nights"), ex: num(d, "exempt_from_nights") }, url = str(d, "source_url", 500), from = str(d, "stays_from"), booked = str(d, "booked_from"), checked = str(d, "checked_on");
  if (!name) return { error: "Name the council area." }; if (!["percent", "flat"].includes(type)) return { error: "Choose how it's charged." }; if (!v.rate || Number.isNaN(v.rate) || v.rate < 0 || v.rate > 100) return { error: "Enter the rate." }; for (const [k, x] of Object.entries(v)) if (Number.isNaN(x) || (x ?? 0) < 0 || (k !== "rate" && k !== "lower" && x !== null && !Number.isInteger(x))) return { error: "Check the numbers." };
  if (!okDay(from)) return { error: "Choose the first date stays are charged." }; if (booked && !okDay(booked)) return { error: "Check the booking date rule." }; if (!okDay(checked)) return { error: "Choose the date you checked the official page." }; if (!https(url) || !str(d, "source_name")) return { error: "Add the official page and its name. Every figure needs a source." }; if (d.get("sure") !== "on") return { error: "Tick the box to confirm you've read the official page." };
  const a = [name, str(d, "nation", 40), type, v.rate, v.lower, v.cap, v.ex, from, booked || null, str(d, "note", 400), str(d, "source_name", 100), url, checked, d.get("live") === "on"];
  if (n) await q("update levy set name=$2,nation=$3,type=$4,rate=$5,lower_rate=$6,cap_nights=$7,exempt_from_nights=$8,stays_from=$9,booked_from=$10,note=$11,source_name=$12,source_url=$13,checked_on=$14,live=$15 where id=$1", [n, ...a]);
  else { if (await one("select 1 from levy where key=$1", [slugify(name)])) return { error: "That area is already in the list." }; await q("insert into levy (name,nation,type,rate,lower_rate,cap_nights,exempt_from_nights,stays_from,booked_from,note,source_name,source_url,checked_on,live,key) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)", [...a, slugify(name)]); }
  await audit(p, "Changed a levy", name); return done("Saved. The site and every calculator now use it. The old version is kept.");
}
export async function setArea(_: Result, d: FormData): Promise<Result> { const p = await needStaff(), k = str(d, "key"), s = str(d, "state"); if (!["open", "interest", "hidden"].includes(s)) return { error: "Choose a setting." }; if (s === "open" && NEEDS_ADVICE.includes(k) && d.get("advice") !== "on") return { error: "Take legal advice first, then tick the box to confirm." }; await q("update area set state=$2 where key=$1", [k, s]); await audit(p, `Set an area to ${s}`, k); return done("Saved."); }
export async function savePerson(_: Result, d: FormData): Promise<Result> { const p = await needStaff(), n = id(d), role = str(d, "role"), blocked = d.get("blocked") === "on"; if (n === p.id) return { error: "Ask another admin to change your own access." }; if (!["member", "editor", "admin"].includes(role)) return { error: "Choose a role." }; const r = await one<{ email: string }>("update person set role=$2, blocked=$3 where id=$1 returning email", [n, role, blocked]); if (!r) return { error: "We can't find that person." }; await q("delete from session where person_id=$1", [n]); await audit(p, `Set access to ${role}${blocked ? ", blocked" : ""}`, r.email); return done("Saved. They'll need to log in again."); }
export async function resetFor(_: Result, d: FormData): Promise<Result> { const p = await needStaff(), r = await one<{ id: number; email: string }>("select id, email from person where id=$1", [id(d)]); if (!r) return { error: "We can't find that person." }; const link = await newLink(r.id); await audit(p, "Made a password reset link", r.email); return { ok: `Send this to ${r.email}. It works once, for 24 hours: ${link}` }; }
