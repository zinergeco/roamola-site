"use client";
import { useState } from "react";
const T = [
  { id: "cost", tab: "Trip cost", label: "What will it really cost?", ask: "", go: "Work it out", note: "Travel, room, levy, food and days out in one total.", path: "tools/trip-cost" },
  { id: "levy", tab: "Visitor levy", label: "Where is the stay?", ask: "area", go: "Check the levy", note: "Every confirmed UK area, from official pages.", path: "tools/visitor-levy" },
  { id: "stay", tab: "Find a stay", label: "Where are you going?", ask: "q", go: "Find stays", note: "Contact the owner and book direct.", path: "stays" },
  { id: "service", tab: "Find help", label: "What does your place need?", ask: "q", go: "Find services", note: "Cleaners, photographers, trades and marketers.", path: "services" },
  { id: "host", tab: "I'm a host", label: "Which rules apply to you?", ask: "", go: "See my rules", note: "Your legal checklist, with official links.", path: "tools/host-rules" },
];
export function Finder({ base, areas }: { base: string; areas: { key: string; name: string }[] }) {
  const [on, set] = useState(0), t = T[on]!;
  return <div className="finder"><div className="tabs" role="tablist" aria-label="What do you want to do?">{T.map((x, i) => <button key={x.id} role="tab" id={`tab-${x.id}`} aria-selected={i === on} aria-controls="finder" tabIndex={i === on ? 0 : -1} onClick={() => set(i)} onKeyDown={(e) => { const m = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (m) { const j = (i + m + T.length) % T.length; set(j); document.getElementById(`tab-${T[j]!.id}`)?.focus(); } }}>{x.tab}</button>)}</div>
    <form id="finder" role="tabpanel" aria-labelledby={`tab-${t.id}`} action={`${base}/${t.path}`}><label htmlFor="ask">{t.label}</label><div className="go">{t.ask === "area" ? <select id="ask" name="area" key="a">{areas.map((a) => <option key={a.key} value={a.key}>{a.name}</option>)}</select> : t.ask ? <input id="ask" name="q" key={t.id} placeholder={t.id === "stay" ? "Edinburgh" : "Cleaning in Leith"} /> : <span id="ask" className="hint">{t.note}</span>}<button className="btn">{t.go}</button></div>{t.ask && <span className="hint">{t.note}</span>}</form></div>;
}
