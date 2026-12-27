import Link from "next/link";
import { Header, Footer, Tabbar, Icon, Scene } from "@/components/ui";
import { Finder } from "@/components/finder";
import { getLevies, today } from "@/lib/levies";
import { day } from "@/lib/calc";
import { TOOLS } from "@/lib/tools";
import { regionOf } from "@/lib/region";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/uk" } };
const PIN: Record<string, [number, number, string?]> = { edinburgh: [70.7, 38.1], glasgow: [67.3, 39, "l"], aberdeen: [74.2, 25.9], cardiff: [70.7, 80.6] };
export default async function Home({ params }: { params: Promise<{ region: string }> }) {
  const region = await regionOf(params), b = `/${region}`, levies = await getLevies(region), now = today(), next = levies.filter((l) => l.stays_from > now).slice(0, 3);
  const posts = await q<{ slug: string; title: string; summary: string; image: string; category: string }>("select slug, title, summary, image, category from article where status = 'published' and region = $1 order by published_at desc, id limit 3", [region]);
  return <div className="has-tabs"><Header region={region} />
    <div className="hero home"><div className="map"><img src="/art/night.webp" alt="" fetchPriority="high" /><div className="pins">{levies.filter((l) => PIN[l.key]).map((l) => { const [x, y, s] = PIN[l.key]!; return <Link key={l.key} className={`pin ${s ?? ""}`} style={{ left: `${x}%`, top: `${y}%`, zIndex: 2 }} href={`${b}/places/${l.key}`}><i /><span>{l.name} {l.type === "flat" ? `£${l.rate.toFixed(2)}` : `${l.rate}%`}</span></Link>; })}</div></div><div className="shade" style={{ pointerEvents: "none" }} />
      <div className="wrap" style={{ pointerEvents: "none" }}><h1>Find your way through UK travel</h1><p className="lead">Real costs, checked rules and direct contact, for travellers and the people who host them.</p><div style={{ pointerEvents: "auto" }}><Finder base={b} areas={levies.map(({ key, name }) => ({ key, name }))} /></div></div></div>
    <main id="main" className="wrap main">
      {next.length > 0 && <section className="col"><h2>Changing next</h2><div className="grid">{next.map((l) => <Link key={l.key} href={`${b}/tools/visitor-levy?area=${l.key}`} className="box tight" style={{ textDecoration: "none", color: "inherit" }}><span className="mono">{day(l.stays_from)}</span><h3>{l.name}: {l.type === "flat" ? `£${l.rate.toFixed(2)} a person a night` : `${l.rate}% levy`}</h3><span className="small">For stays from this date. Work yours out.</span></Link>)}</div></section>}
      <section className="grid"><Scene img="harbour" title="Stays" text="Contact the owner and book direct." href={`${b}/stays`} /><Scene img="city" title="Services" text="Help for places to stay, venues and restaurants." href={`${b}/services`} /><Scene img="hotel" title="Own a place like this" text="Test the numbers before you buy." href={`${b}/tools/buy-a-guest-house`} /><Scene img="camp" title="Group trips" text="Tell us what you'd join or run." href={`${b}/group-trips`} /></section>
      <section className="col"><div className="row between"><h2>Tools you can use now</h2><Link href={`${b}/tools`}>All {TOOLS.length} tools</Link></div><div className="grid" style={{ columnGap: 28, rowGap: 0 }}>{TOOLS.filter((t) => t.slug !== "room-revenue" && t.slug !== "group-trip-price" && t.slug !== "planner-quote").map((t) => <Link key={t.slug} className="toolrow" href={`${b}/tools/${t.slug}`}><span className="tile"><Icon n={t.icon} /></span><span><strong>{t.title}</strong><br /><span className="small">{t.text}</span></span></Link>)}</div></section>
      <section className="box night split even" style={{ display: "grid", padding: "clamp(22px,4vw,40px)" }}><div className="col"><h2>Run a place to stay?</h2><p className="txt">A free account keeps your rules, deadlines and levy records together, and sends guests straight to you.</p><div className="row"><Link className="btn" href="/signup">Create a free account</Link><Link className="btn s" href={`${b}/for-business`}>See what you get</Link></div></div><ul className="col g8" style={{ paddingLeft: 20 }}><li>Levy worked out on every booking, ready to download</li><li>A checklist for your nation, with due dates</li><li>Your own page and direct enquiries, with no commission</li><li>Checked local cleaners, trades and photographers as they join</li></ul></section>
      {posts.length > 0 && <section className="col"><div className="row between"><h2>Worth reading</h2><Link href={`${b}/guides`}>All guides</Link></div><div className="grid">{posts.map((p) => <Link className="card" key={p.slug} href={`${b}/guides/${p.slug}`}><img src={p.image} alt="" loading="lazy" /><div><span className="small">{p.category}</span><h3>{p.title}</h3><p className="small">{p.summary}</p></div></Link>)}</div></section>}
    </main><Footer region={region} /><Tabbar region={region} at="" /></div>;
}
