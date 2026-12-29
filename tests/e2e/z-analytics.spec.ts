import { expect, test, type Page } from "@playwright/test";
/** Turns the counter on for a test and records what would load, without calling Google. */
async function ready(page: Page) { const hits: string[] = []; await page.route(/googletagmanager\.com|google-analytics\.com/, (r) => { hits.push(r.request().url()); return r.fulfill({ contentType: "text/javascript", body: "" }); }); await page.addInitScript(() => localStorage.setItem("roamola-analytics-test", "1")); return hits; }
const events = (page: Page) => page.evaluate(() => ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? []).map((x) => Array.from(x as ArrayLike<unknown>)));
test("nothing from Google loads until someone accepts", async ({ page }) => {
  const hits = await ready(page); await page.goto("/uk"); await expect(page.getByText("Can we count your visit?")).toBeVisible(); expect(hits).toEqual([]);
  const [a, b] = await Promise.all(["Accept", "Reject"].map((n) => page.locator(".cookies").getByRole("button", { name: n }).boundingBox())); expect(a!.width).toBeCloseTo(b!.width, 0); expect(a!.height).toBe(b!.height);
  await page.getByRole("button", { name: "Reject" }).click(); await page.goto("/uk/tools"); await expect(page.getByText("Can we count your visit?")).toHaveCount(0); expect(hits).toEqual([]);
  await page.getByRole("button", { name: "Cookie settings" }).click(); await page.getByRole("button", { name: "Accept" }).click(); await expect.poll(() => hits.length).toBe(1); expect(hits[0]).toContain("GTM-PTBCQ936");
  const c = (await events(page)).find((x) => x[0] === "consent")![2]; expect(c).toEqual({ analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
});
test("useful actions are counted, without what people typed", async ({ page }) => {
  await ready(page); await page.goto("/uk/tools/nightly-price"); await page.getByRole("button", { name: "Accept" }).click(); await page.getByLabel("Nights sold a month").fill("20"); await page.getByLabel("Nights sold a month").blur(); expect((await events(page)).filter((x) => x[1] === "tool_use")).toEqual([["event", "tool_use", { tool: "nightly-price" }]]);
  await page.goto("/uk/contact"); await page.getByLabel("Your name").fill("Private Person"); await page.getByLabel("Email").fill("private@example.com"); await page.getByLabel("Message").fill("Hello there"); await page.getByRole("button", { name: "Send message" }).click(); await expect(page.getByRole("status")).toBeVisible(); const e = await events(page); expect(e.filter((x) => x[1] === "contact")).toHaveLength(1); expect(JSON.stringify(e)).not.toMatch(/private/i);
});
test("accounts, sign-in and shared trips are never counted", async ({ page }) => {
  const hits = await ready(page); await page.goto("/uk"); await page.getByRole("button", { name: "Accept" }).click(); await expect.poll(() => hits.length).toBe(1);
  await page.getByRole("link", { name: "My account" }).first().click(); await expect(page).toHaveURL(/login/); expect(await page.evaluate(() => (window as unknown as { dataLayer?: unknown }).dataLayer)).toBeUndefined();
  await page.goto("/uk/plan"); await page.getByRole("button", { name: "Save and get a link" }).click(); const href = (await page.locator("#itinerary a[href^='/uk/plan/']").getAttribute("href"))!; const n = hits.length; await page.goto(href); await expect(page.getByRole("heading", { name: "Shared trip" })).toBeVisible(); expect(hits.length).toBe(n);
});
test("the cookie question fits a small phone, above the tab bar", async ({ page }) => { await ready(page); await page.setViewportSize({ width: 320, height: 640 }); await page.goto("/uk"); const c = (await page.locator(".cookies").boundingBox())!, t = (await page.locator(".tabbar").boundingBox())!; expect(c.y + c.height).toBeLessThanOrEqual(t.y); expect(c.x + c.width).toBeLessThanOrEqual(320); await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: "test-results/cookies-phone.png" }); await page.setViewportSize({ width: 1360, height: 800 }); await page.screenshot({ path: "test-results/cookies.png" }); });
