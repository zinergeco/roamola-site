"use client";
import { useActionState, startTransition, useRef, useEffect, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
export type Result = { ok?: string; error?: string } | null;
/** Sends a form to the server and shows the answer. What was typed stays put if something needs fixing. */
export function Form({ action, submit, children, className = "col", kind = "", confirm, clear, count }: { action: (prev: Result, data: FormData) => Promise<Result>; submit: string; children?: ReactNode; className?: string; kind?: string; confirm?: string; clear?: boolean; count?: [event: string, details: Record<string, string>] }) {
  const [res, run, busy] = useActionState(action, null), form = useRef<HTMLFormElement>(null), msg = useRef<HTMLParagraphElement>(null);
  const counted = useRef<Result>(null);
  useEffect(() => { if (res?.ok && count && counted.current !== res) { counted.current = res; track(...count); } }, [res, count]);
  useEffect(() => { if (res?.ok && clear) form.current?.reset(); if (res) msg.current?.focus(); }, [res, clear]);
  return <form ref={form} className={className} action={run} onSubmit={(e) => { e.preventDefault(); if (confirm && !window.confirm(confirm)) return; const d = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => run(d)); }}>
    {children}
    <button className={`btn ${kind}`} disabled={busy}>{busy ? "One moment…" : submit}</button>
    {(res?.ok || res?.error) && <p ref={msg} tabIndex={-1} role={res.error ? "alert" : "status"} className={`msg ${res.error ? "bad" : ""}`}>{res.error ?? res.ok}</p>}
  </form>;
}
export const Trap = () => <div className="trap" aria-hidden="true"><label>Leave this empty<input name="company_fax" tabIndex={-1} autoComplete="off" /></label></div>;
export const PrintButton = () => <button type="button" className="btn s noprint" onClick={() => window.print()}>Print or save as PDF</button>;
export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) { const b = useRef<HTMLButtonElement>(null); return <button ref={b} type="button" className="btn s mini" onClick={async () => { try { await navigator.clipboard.writeText(text); b.current!.textContent = "Copied"; } catch { b.current!.textContent = "Select and copy it by hand"; } }}>{label}</button>; }
/** A section that starts open or shut, then stays how the person left it, even after the page updates. */
export function Fold({ open: start = false, title, className = "box", children }: { open?: boolean; title: ReactNode; className?: string; children: ReactNode }) { const [open, set] = useState(start); return <details className={className} open={open} onToggle={(e) => set(e.currentTarget.open)}><summary>{title}</summary>{children}</details>; }
