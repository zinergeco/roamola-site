import { me, SITE } from "../auth";
import { hotelMode } from "./hotels";
/** Real prices are for everyone. Pretend prices from a test key are for admins only. */
export async function mayPrice() { const m = hotelMode(); return m === "live" || (m === "test" && (await me())?.role === "admin"); }
export const ours = (req: Request) => { const o = req.headers.get("origin"); return !!o && (o === SITE || new URL(o).host === req.headers.get("host")); };
export async function body(req: Request, max = 40_000): Promise<unknown> { const t = await req.text(); if (t.length > max) return null; try { return JSON.parse(t); } catch { return null; } }
export const no = (error: string, status = 400) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
