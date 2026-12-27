import { createHash, createPublicKey, verify, type KeyObject } from "node:crypto";
/**
 * Articles from PostOQue, Zinerge's marketing app. A person approves each one there first.
 * PostOQue signs every request with a key only it holds, and we check it against the public half on its own address. The
 * signature covers the time, this website and the whole message, so a request can't be changed, reused later or sent on.
 */
const KEYS_URL = () => process.env.POSTOQUE_KEYS_URL ?? "https://app.postoque.com/.well-known/postoque.json", FRESH = 5 * 60_000, RELOAD = 60_000;
let keys = new Map<string, KeyObject>(), loadedAt = 0;
export class Refused extends Error { constructor(public status: number, message: string) { super(message); } }

async function keyFor(id: string) {
  // An unknown key may be a new one, so look again, but at most once a minute.
  if (!keys.has(id) && Date.now() - loadedAt > RELOAD) {
    try {
      const r = await fetch(KEYS_URL(), { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) }), d = (await r.json()) as { keys: { id: string; key: string }[] };
      keys = new Map(d.keys.map((k) => [k.id, createPublicKey({ key: Buffer.from(k.key, "base64"), format: "der", type: "spki" })]));
    } catch { throw new Refused(503, "PostOQue's key could not be read."); }
    loadedAt = Date.now();
  }
  return keys.get(id);
}
/** Returns the message if PostOQue really sent it to this website just now. */
export async function open(raw: Buffer, h: Headers, site: string): Promise<{ message: unknown; time: number }> {
  const time = h.get("x-postoque-time") ?? "", key = await keyFor(h.get("x-postoque-key") ?? ""), host = new URL(site).host.replace(/^www\./, "");
  const signed = ["postoque-v1", time, host, createHash("sha256").update(raw).digest("hex")].join("\n");
  if (!key || key.asymmetricKeyType !== "ed25519" || !(Math.abs(Date.now() - Number(time)) < FRESH) || !verify(null, Buffer.from(signed), key, Buffer.from(h.get("x-postoque-signature") ?? "", "base64"))) throw new Refused(401, "That request was not signed by PostOQue.");
  return { message: JSON.parse(raw.toString("utf8")), time: Number(time) };
}
