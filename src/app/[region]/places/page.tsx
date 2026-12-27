import Link from "next/link";
import { Page, Hero, Bars } from "@/components/ui";
import { PLACES, ONS } from "@/lib/places";
import { getLevies, rateText } from "@/lib/levies";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
export const metadata = { title: "Places", description: "Visitor levies, local rules and demand for seven UK areas.", alternates: { canonical: "/uk/places" } };
export default async function Places({ params }: { params: Promise<{ region: string }> }) {
  const region = await regionOf(params), levies = await getLevies(region);
  return <Page region={region} at="places" hero={<Hero img="castle" title="Seven places, in depth" text="We start where the rules are changing or demand is highest, then add more." />}><div className="grid">{PLACES.map((p) => { const l = levies.find((x) => x.key === p.levy); return <Link className="card" key={p.slug} href={`/${region}/places/${p.slug}`}><img src={`/art/${p.image}.webp`} alt="" loading="lazy" /><div><h2>{p.name}</h2><span className="small">{l ? rateText(l) : "No confirmed levy"}</span></div></Link>; })}</div>
    <section className="box"><h2>Where short lets are busiest</h2><p className="small">Guest nights, {ONS.period}</p><Bars alt="Guest nights in short lets" rows={PLACES.filter((p) => p.nights).sort((a, b) => b.nights! - a.nights!).map((p) => ({ name: p.name, value: p.nights!, label: `${(p.nights! / 1e6).toFixed(2)}m` }))} /><p className="small">Source: <a href={ONS.url} rel="noopener">Office for National Statistics</a>.</p></section></Page>;
}
