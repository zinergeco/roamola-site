import { describe, expect, it } from "vitest";
import { affiliateCodes, csv, render, slugify } from "@/lib/content";
import { rulesFor } from "@/lib/rules";
const offers = new Map([["tour", { code: "tour", name: "Castle <tour>", blurb: "A walk", button: "See it", programme: "X" }]]);
describe("article text", () => {
  it("labels and marks commission links", () => { const h = render("Try [this tour](aff:tour).", { offers, page: "my-page" }); expect(h).toContain('href="/go/tour?from=my-page"'); expect(h).toContain("sponsored nofollow"); expect(h).toContain("commission link"); });
  it("turns a missing or paused link into words", () => { const h = render("Try [this tour](aff:gone).\n\n{{offer:gone}}", { offers }); expect(h).not.toContain("<a"); expect(h).toContain("this tour"); });
  it("draws labelled cards", () => { const h = render("Hi\n\n{{offer:tour}}\n\nBye", { offers }); expect(h).toContain("We earn commission"); expect(h).toContain("Castle &lt;tour&gt;"); expect(h).toContain("Bye"); });
  it("never runs HTML or script links", () => { const h = render('<script>x()</script>\n\n<img src=x onerror=y>\n\n[a](javascript:x) [b](//evil.test) ![z](https://evil.test/p.png) **ok**'); expect(h).not.toMatch(/<script|<img|href="javascript|evil\.test"/i); expect(h).toContain("<strong>ok</strong>"); });
  it("finds the codes used", () => expect(affiliateCodes("[a](aff:one) {{offer:two}} [b](aff:one)")).toEqual(["one", "two"]));
  it("makes tidy addresses", () => expect(slugify("  Café & B&B's Guide! ")).toBe("cafe-b-bs-guide"));
});
it("stops spreadsheet formulas", () => expect(csv([["=1+1", 'a"b', -5]])).toContain('"\'=1+1","a""b","-5"'));
it("gives each nation its own rules", () => { const k = (nation: string, x = {}) => rulesFor({ nation, london: false, gas: true, whole: true, ...x }).map((r) => r.key); expect(k("Wales")).toContain("wales-register"); expect(k("Scotland")).toContain("scot-licence"); expect(k("England")).not.toContain("london-90"); expect(k("England", { london: true })).toContain("london-90"); expect(k("Northern Ireland")).toContain("ni-certificate"); });
