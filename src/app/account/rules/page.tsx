import { Account } from "@/components/account-shell";
import { Chip, Field } from "@/components/ui";
import { Fold, Form } from "@/components/forms";
import { saveCheck, saveHost } from "@/app/actions/account";
import { needMember } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { day } from "@/lib/calc";
import { NATIONS, RULES_CHECKED, rulesFor } from "@/lib/rules";
export const metadata = { title: "Rules checklist", robots: "noindex" };
export default async function Rules() {
  const p = await needMember(), h = await one<{ nation: string; london: boolean; gas: boolean; whole_place: boolean }>("select * from host_profile where person_id = $1", [p.id]), done = new Map((await q<{ rule: string; done: boolean; due: string | null; note: string }>("select * from host_check where person_id = $1", [p.id])).map((c) => [c.rule, c])), list = h ? rulesFor({ ...h, whole: h.whole_place }) : [], n = list.filter((r) => done.get(r.key)?.done).length;
  const C = ({ n, t, on }: { n: string; t: string; on?: boolean }) => <label className="check"><input type="checkbox" name={n} defaultChecked={on} />{t}</label>;
  return <Account at="/account/rules"><div className="row between"><h1>Rules checklist</h1>{h && <Chip k={n === list.length ? "ok" : "warn"}>{n} of {list.length} done</Chip>}</div>
    <Fold open={!h} title={<strong style={{ fontSize: 19 }}>{h ? `About your place: ${h.nation}` : "Tell us about your place"}</strong>}><Form action={saveHost} submit={h ? "Update checklist" : "Build my checklist"}><div className="field"><label htmlFor="nation">Where is it?</label><select id="nation" name="nation" defaultValue={h?.nation ?? "England"}>{NATIONS.map((x) => <option key={x}>{x}</option>)}</select></div><C n="whole" t="Guests get the whole home" on={h?.whole_place ?? true} /><C n="london" t="It's in London" on={h?.london} /><C n="gas" t="It has gas appliances" on={h?.gas ?? true} /></Form></Fold>
    {list.map((r) => { const c = done.get(r.key); return <section className="box" key={r.key}><div className="row between"><h2>{r.title}</h2><Chip k={c?.done ? "ok" : r.level === "must" ? "warn" : "info"}>{c?.done ? "Done" : r.level === "must" ? "To do" : "Check or watch"}</Chip></div><p>{r.text}</p><p className="small">{r.due ? `By ${day(r.due)}. ` : ""}{r.every ? `${r.every}. ` : ""}Source: <a href={r.url} rel="noopener">{r.source}</a></p><Form action={saveCheck} submit="Save" kind="s"><input type="hidden" name="rule" value={r.key} /><C n="done" t="I've done this" on={c?.done} /><div className="grid f"><Field id={`due-${r.key}`} name="due" label="Next due" type="date" defaultValue={c?.due ?? ""} /><Field id={`note-${r.key}`} name="note" label="Note or licence number" defaultValue={c?.note} maxLength={300} /></div></Form></section>; })}
    {h && <p className="small">Rules checked {day(RULES_CHECKED)}. This isn&apos;t every rule that could apply. It&apos;s information, not legal advice.</p>}</Account>;
}
