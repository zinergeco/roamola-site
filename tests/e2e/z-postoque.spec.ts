import { createHash, generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import { createServer, type Server } from "node:http";
import { expect, test } from "@playwright/test";
import pg from "pg";
test.describe.configure({ mode: "serial" });
const db = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL ?? "postgres://roamola:test@localhost:5432/roamola_test", options: "-c search_path=app" });
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const ours = generateKeyPairSync("ed25519"), other = generateKeyPairSync("ed25519"); let keys: Server;
// Named to run last, because site.spec.ts counts on the first picture being its own.
// The site reads PostOQue's public key from here. See POSTOQUE_KEYS_URL in playwright.config.ts.
test.beforeAll(async () => { keys = createServer((_, r) => r.end(JSON.stringify({ keys: [{ id: "k1", key: ours.publicKey.export({ type: "spki", format: "der" }).toString("base64") }] }))); await new Promise<void>((ok) => keys.listen(3198, ok)); });
test.afterAll(async () => { keys.close(); await db.end(); });
const article = (x = {}) => ({ action: "article", id: "a-1", title: "Two days in Whitby", summary: "What to see in Whitby in one weekend.", body: "## Start at the abbey\n\nClimb the **steps** early. [Opening times](https://www.english-heritage.org.uk/).\n\n- Harbour\n- Beach\n\n<script>x()</script>", category: "Guides", picture: { type: "image/png", alt: "The harbour", data: PNG }, ...x });
async function send(message: unknown, o: { key?: KeyObject; time?: number; host?: string; tamper?: string } = {}) {
  const body = JSON.stringify(message), time = String(o.time ?? Date.now()), signed = ["postoque-v1", time, o.host ?? "localhost:3100", createHash("sha256").update(body).digest("hex")].join("\n");
  const r = await fetch("http://localhost:3100/api/postoque", { method: "POST", body: body + (o.tamper ?? ""), headers: { "content-type": "application/json", "x-postoque-key": "k1", "x-postoque-time": time, "x-postoque-signature": sign(null, Buffer.from(signed), o.key ?? ours.privateKey).toString("base64") } });
  return { status: r.status, data: await r.json() };
}
const sent = async () => (await db.query("select a.* from article a join postoque_article p on p.article_id = a.id order by a.id")).rows;
test("only a fresh request PostOQue signed for this site counts", async () => {
  expect((await send(article(), { key: other.privateKey })).status).toBe(401); expect((await send(article(), { tamper: " " })).status).toBe(401); expect((await send(article(), { host: "realvian.co.uk" })).status).toBe(401); expect((await send(article(), { time: Date.now() - 360_000 })).status).toBe(401);
  expect((await fetch("http://localhost:3100/api/postoque", { method: "POST", body: "{}" })).status).toBe(401); expect(await sent()).toEqual([]);
  const c = await send({ action: "check" }); expect(c.data).toMatchObject({ ok: true, mode: "publish" }); expect(c.data.categories.length).toBeGreaterThan(0);
});
test("an article goes live once, however often it's sent", async ({ page }) => {
  const [a, b] = await Promise.all([send(article()), send(article())]); expect(a.data.url).toMatch(/\/uk\/guides\/two-days-in-whitby$/); expect(b.data).toEqual(a.data); const rows = await sent(); expect(rows.length).toBe(1); expect(rows[0].image).toMatch(/^\/media\/\d+$/);
  await page.goto("/uk/guides/two-days-in-whitby"); await expect(page.getByRole("heading", { name: "Two days in Whitby" })).toBeVisible(); await expect(page.locator(".prose strong")).toHaveText("steps"); await expect(page.getByAltText("The harbour")).toBeVisible(); expect(await page.content()).not.toContain("<script>x()"); await page.goto("/uk/guides"); await expect(page.getByText("Two days in Whitby")).toBeVisible();
});
test("a newer version changes it, an older one doesn't, and unfinished ones are refused", async () => {
  await send(article({ title: "Three days in Whitby" }), { time: Date.now() + 1000 }); await send(article({ title: "Old" }), { time: Date.now() - 60_000 }); const rows = await sent(); expect(rows.map((r) => [r.title, r.slug])).toEqual([["Three days in Whitby", "two-days-in-whitby"]]);
  for (const x of [{ body: `${article().body} [CHECK: price]` }, { title: "" }, { summary: "Short" }, { picture: { data: "PHN2Zy8+" } }]) expect((await send(article({ id: "a-2", ...x }))).status).toBe(400);
  await db.query("update article set status = 'draft' where slug = 'two-days-in-whitby'"); expect((await send(article({ title: "Back again" }), { time: Date.now() + 2000 })).status).toBe(409); expect((await fetch("http://localhost:3100/uk/guides/two-days-in-whitby")).status).toBe(404);
});
