import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Page, Hero, Chip } from "@/components/ui";
import { LevyTool } from "@/components/tools";
import { PLACES, ONS } from "@/lib/places";
import { getLevies, rateText, today } from "@/lib/levies";
import { rulesFor, RULES_CHECKED } from "@/lib/rules";
import { day } from "@/lib/calc";
import { q } from "@/lib/db";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ region: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { region, slug } = await params, p = PLACES.find((x) => x.slug === slug); return p ? { title: `${p.name}: visitor levy, rules and stays`, description: p.intro, alternates: { canonical: `/${region}/places/${slug}` } } : {}; }
export default async function PlacePage({ params }: P) {
  const region = await regionOf(params), { slug } = await params, p = PLACES.find((x) => x.slug === slug); if (!p) notFound();
  const levies = await getLevies(region), l = levies.find((x) => x.key === p.levy), rules = rulesFor({ nation: p.nation, london: slug === "westminster", gas: true, whole: true });
  const near = await q<{ slug: string; title: string; kind: string; price: string }>("select l.slug, l.title, l.kind, l.price from listing l join area a on a.key = l.kind where l.region = $1 and l.status = 'approved' and a.state = 'open' and l.kind in ('stay','service') and (l.place ilike $2 or l.details->>'covers' ilike $2) order by l.approved_at desc limit 6", [region, `%${p.name}%`]);
  return <Page region={region} at="places" hero={<Hero img={p.image} title={p.name} text={p.intro}><div className="row"><Link className="btn" href={`/${region}/stays?q=${p.name}`}>Stays here</Link><Link className="btn s" href={`/${region}/tools/trip-cost`}>Work out a trip</Link></div></Hero>}>
    {l ? <section className="col"><div className="row"><h2>Visitor levy: {rateText(l)}</h2><Chip k={l.stays_from <= today() ? "ok" : "info"}>{l.stays_from <= today() ? "In force" : `From ${day(l.stays_from)}`}</Chip></div><LevyTool levies={[l]} start={l.key} today={today()} /></section> : <section className="box"><h2>Visitor levy</h2><p>{p.levyNote}</p><p className="small">Checked 27 December 2026.</p></section>}
    <div className="split"><section className="box"><h2>If you host in {p.name}</h2>{rules.map((r) => <div className="todo" key={r.key}><div><strong>{r.title}</strong><p className="small">{r.text} <a href={r.url} rel="noopener">{r.source}</a></p></div></div>)}<p className="small">Checked {day(RULES_CHECKED)}. Information, not legal advice.</p></section>
      <div className="col">{p.nights && <div className="box"><span className="small">Guest nights in short lets</span><span className="kpi num">{p.nights.toLocaleString("en-GB")}</span><span className="small">{ONS.period}. Source: <a href={ONS.url} rel="noopener">Office for National Statistics</a>.</span></div>}<div className="box night"><h2>Host here?</h2><p className="txt">Keep your rules, dates and levy records in one free account.</p><Link className="btn" href="/signup">Create a free account</Link></div></div></div>
    {near.length > 0 && <section className="col"><h2>On Roamola in {p.name}</h2><div className="grid">{near.map((x) => <Link key={x.slug} className="box tight" style={{ textDecoration: "none", color: "inherit" }} href={`/${region}/${x.kind === "stay" ? "stays" : "services"}/${x.slug}`}><h3>{x.title}</h3><span className="small">{x.price}</span></Link>)}</div></section>}</Page>;
}
