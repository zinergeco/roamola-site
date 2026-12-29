"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { choice, choose, live, start, track } from "@/lib/analytics";
/** Pages that are never counted: accounts, sign-in, and trips shared by private link. */
const PRIVATE = /^\/(account|admin|login|logout|signup|forgot|reset|setup)\b|^\/[a-z]+\/plan\/./;
/** The cookie question, and the few actions worth counting. Sits on public pages only. */
export function Analytics({ base }: { base: string }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!live()) return; const secret = PRIVATE.test(location.pathname), c = choice(); if (!secret) { if (c) start(); else if (c === null) setAsk(true); }
    const open = () => setAsk(true), used = new Set<string>();
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null; if (!a || a.origin !== location.origin) return;
      if (a.pathname.startsWith("/go/")) { const out = a.pathname === "/go/out"; track("partner_click", { partner: out ? a.search.match(/[?&]p=([a-z-]+)/)?.[1] ?? "" : a.pathname.slice(4), from_page: location.pathname }); }
      // A private page opens afresh, so the counter that's running here never goes with it.
      else if (PRIVATE.test(a.pathname) && choice()) e.stopPropagation();
    };
    const change = () => { const t = location.pathname.match(/\/tools\/([a-z-]+)$/)?.[1] ?? (/\/plan$/.test(location.pathname) ? "trip-planner" : ""); if (t && !used.has(t) && choice()) { used.add(t); track("tool_use", { tool: t }); } };
    addEventListener("roamola:cookies", open); addEventListener("click", click, true); addEventListener("change", change, true);
    return () => { removeEventListener("roamola:cookies", open); removeEventListener("click", click, true); removeEventListener("change", change, true); };
  }, []);
  if (!ask) return null; const pick = (yes: boolean) => { choose(yes); setAsk(false); };
  return <section className="cookies noprint" aria-label="Cookie choice"><div><strong>Can we count your visit?</strong><p className="small">Google Analytics shows us which pages help people. It uses cookies, so it stays off unless you accept. No adverts. <Link href={`${base}/privacy#cookies`}>Cookie details</Link></p></div><div className="row g8"><button type="button" className="btn s" onClick={() => pick(false)}>Reject</button><button type="button" className="btn s" onClick={() => pick(true)}>Accept</button></div></section>;
}
export const CookieSettings = () => <button type="button" className="linkish" onClick={() => dispatchEvent(new Event("roamola:cookies"))}>Cookie settings</button>;
/** Counts something once, when the page it sits on opens. */
export function Count({ event, details }: { event: string; details: Record<string, string> }) { const d = JSON.stringify(details); useEffect(() => { const t = setTimeout(() => track(event, JSON.parse(d)), 300); return () => clearTimeout(t); }, [event, d]); return null; }
