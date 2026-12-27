import { Marked } from "marked";
export type Offer = { code: string; name: string; blurb: string; button: string; programme: string };
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
export const affiliateCodes = (md: string) => [...new Set([...md.matchAll(/(?:\]\(aff:|\{\{offer:)([a-z0-9-]+)/g)].map((m) => m[1]!))];
/**
 * Article text to safe HTML. Raw HTML is shown as text, never run.
 *   [words](aff:code)   commission link      {{offer:code}}  commission card
 *   {{tool:slug}}       link to a tool       {{free:slug}}   link to a free guide
 * Links whose code is missing or switched off become plain words, so readers never meet a dead link.
 */
export function render(md: string, o: { offers?: Map<string, Offer>; tools?: Map<string, { title: string; text: string }>; free?: Map<string, { title: string; summary: string }>; base?: string; page?: string } = {}) {
  const { offers = new Map(), tools = new Map(), free = new Map(), base = "/uk", page = "" } = o, go = (c: string) => `/go/${c}${page ? `?from=${encodeURIComponent(page)}` : ""}`;
  const card = (cls: string, title: string, text: string, href: string, button: string, tag = "", rel = "") => `<aside class="embed ${cls}"><div><strong>${esc(title)}</strong>${tag ? `<span class="chip warn">${tag}</span>` : ""}<p>${esc(text)}</p></div><a class="btn" href="${href}"${rel}>${esc(button)}</a></aside>\n`;
  const m = new Marked({ gfm: true, breaks: false });
  m.use({
    extensions: [{ name: "embed", level: "block", start: (s: string) => s.match(/^\{\{/m)?.index, tokenizer(src: string) { const x = /^\{\{(offer|tool|free):([a-z0-9-]+)\}\}[ \t]*(?:\n|$)/.exec(src); return x ? { type: "embed", raw: x[0], kind: x[1], code: x[2] } : undefined; }, renderer(t) {
      const k = t.kind as string, c = t.code as string;
      if (k === "offer") { const f = offers.get(c); return f ? card("offer", f.name, f.blurb, go(c), f.button, "We earn commission", ' rel="sponsored nofollow noopener" target="_blank"') : ""; }
      if (k === "tool") { const f = tools.get(c); return f ? card("tool", f.title, f.text, `${base}/tools/${c}`, "Open the tool") : ""; }
      const f = free.get(c); return f ? card("free", f.title, f.summary, `${base}/free/${c}`, "Get it free") : "";
    } }],
    renderer: {
      html(t) { return esc(t.text); },
      heading(t) { const d = Math.min(Math.max(t.depth, 2), 4), text = this.parser.parseInline(t.tokens); return `<h${d} id="${slugify(t.text)}">${text}</h${d}>\n`; },
      link(t) {
        const text = this.parser.parseInline(t.tokens), a = /^aff:([a-z0-9-]+)$/.exec(t.href);
        if (a) return offers.has(a[1]!) ? `<a href="${go(a[1]!)}" rel="sponsored nofollow noopener" target="_blank">${text}</a> <span class="com">(commission link)</span>` : text;
        if (/^(\/(?!\/)|#)/.test(t.href)) return `<a href="${esc(t.href)}">${text}</a>`;
        return /^(https:\/\/|mailto:)/i.test(t.href) ? `<a href="${esc(t.href)}" rel="noopener">${text}</a>` : text;
      },
      image(t) { return /^\/(art|media)\/[\w.-]+$/.test(t.href) ? `<img src="${t.href}" alt="${esc(t.text)}" loading="lazy">` : ""; },
      table(t) { const cell = (c: { tokens: never[] }, tag: string) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`; return `<div class="scroll"><table><thead><tr>${t.header.map((c) => cell(c as never, "th")).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => cell(c as never, "td")).join("")}</tr>`).join("")}</tbody></table></div>\n`; },
    },
  });
  return m.parse(md, { async: false }) as string;
}
export const csv = (rows: (string | number | null)[][]) => "\ufeff" + rows.map((r) => r.map((v) => { let s = String(v ?? ""); if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(",")).join("\r\n");
