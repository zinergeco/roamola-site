import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { one, q } from "./db";
export type Person = { id: number; email: string; name: string; role: "member" | "editor" | "admin"; business: string };
const COOKIE = "roamola_session", DAYS = 30;
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const derive = (pw: string, salt: string) => new Promise<Buffer>((ok, no) => scrypt(pw, salt, 64, { N: 32768, maxmem: 128 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));
export async function hashPassword(pw: string) { const salt = randomBytes(16).toString("hex"); return `${salt}:${(await derive(pw, salt)).toString("hex")}`; }
export async function checkPassword(pw: string, stored: string) { const [salt = "", key = ""] = stored.split(":"); const a = await derive(pw, salt), b = Buffer.from(key, "hex"); return a.length === b.length && timingSafeEqual(a, b); }
export async function signIn(id: number) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into session (token_hash, person_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [sha(token), id, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES, path: "/", maxAge: DAYS * 86400 });
}
export async function signOut() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await q("delete from session where token_hash = $1", [sha(t)]); c.delete(COOKIE); }
export async function me(): Promise<Person | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  return one<Person>("select p.id, p.email, p.name, p.role, p.business from session s join person p on p.id = s.person_id where s.token_hash = $1 and s.expires_at > now() and not p.blocked", [sha(t)]);
}
export async function needMember() { return (await me()) ?? redirect("/login"); }
/** Editors see articles, pictures, free guides and affiliate links. Admins see everything. */
export async function needStaff(level: "editor" | "admin" = "admin") {
  const p = await needMember(); if (p.role === "admin" || (level === "editor" && p.role === "editor")) return p;
  redirect("/account");
}
export async function ip() { const h = await headers(); return sha((h.get("x-forwarded-for") ?? "local").split(",")[0]!.trim() + "roamola").slice(0, 24); }
export const audit = (p: Person | null, action: string, target = "") => q("insert into audit (person_id, action, target) values ($1, $2, $3)", [p?.id ?? null, action, target.slice(0, 200)]);
export async function newLink(personId: number) { const t = randomBytes(24).toString("base64url"); await q("delete from reset_link where person_id = $1", [personId]); await q("insert into reset_link (token_hash, person_id, expires_at) values ($1, $2, now() + interval '24 hours')", [sha(t), personId]); return `${SITE}/reset/${t}`; }
export const SITE = (process.env.SITE_URL ?? "https://roamola.com").replace(/\/$/, "");
