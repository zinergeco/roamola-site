"use client";
import { useState, useTransition } from "react";
import { aiDraft } from "@/app/actions/account";
/** Fills a text box with an AI draft built from other boxes on the same form. */
export function AiDraft({ job, from, into, label, extra = "" }: { job: "article" | "listing" | "reply"; from: string[]; into: string; label: string; extra?: string }) {
  const [busy, go] = useTransition(), [msg, set] = useState("");
  return <div className="col g8"><button type="button" className="btn sand mini" disabled={busy} onClick={() => go(async () => { const facts = [extra, ...from.map((id) => { const e = document.getElementById(id) as HTMLInputElement | null; return e?.value ? `${id.replace(/^d_/, "")}: ${e.value}` : ""; })].filter(Boolean).join("\n"); const r = await aiDraft(job, facts), t = document.getElementById(into) as HTMLTextAreaElement | null; if (r.text && t) { t.value = r.text; t.dispatchEvent(new Event("input", { bubbles: true })); set("Draft added. Check every line before you save."); } else set(r.error ?? "No draft came back. Try again."); })}>{busy ? "Writing…" : label}</button>{msg && <p role="status" className="small">{msg}</p>}</div>;
}
