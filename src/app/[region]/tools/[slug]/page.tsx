import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Page } from "@/components/ui";
import { Tool } from "@/components/tools";
import { TOOLS } from "@/lib/tools";
import { getLevies, rateText, today } from "@/lib/levies";
import { day } from "@/lib/calc";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ region: string; slug: string }>; searchParams: Promise<{ area?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug, region } = await params, t = TOOLS.find((x) => x.slug === slug); return t ? { title: t.title, description: `${t.text} Free, no sign-up.`, alternates: { canonical: `/${region}/tools/${slug}` } } : {}; }
const NEXT: Record<string, [string, string, string, string]> = {
  host: ["Want this done for you?", "Zinerge, the agency behind Roamola, builds websites and direct booking pages for places to stay.", "grow?for=direct-bookings", "Ask for a free check"],
  planner: ["Get clients through Roamola", "We're signing up the first planners and organisers now.", "planners", "Join the list"],
  food: ["Fill more tables", "Zinerge helps restaurants with websites, local search and advertising.", "grow?for=restaurant", "Ask for a free check"],
};
export default async function ToolPage({ params, searchParams }: P) {
  const region = await regionOf(params), { slug } = await params, t = TOOLS.find((x) => x.slug === slug); if (!t) notFound();
  const levies = await getLevies(region), cta = NEXT[t.help];
  return <Page region={region} at="tools"><div className="col"><Link href={`/${region}/tools`}>All tools</Link><h1>{t.title}</h1><p className="lead">{t.text}</p></div><Tool slug={slug} levies={levies} today={today()} start={(await searchParams).area} />
    {slug === "visitor-levy" && <section className="col"><h2>Every confirmed UK levy</h2><table className="cards nw"><thead><tr><th>Area</th><th>Charge</th><th>Stays from</th><th>Good to know</th></tr></thead><tbody>{levies.map((l) => <tr key={l.key}><th scope="row">{l.name}</th><td data-l="Charge">{rateText(l)}</td><td data-l="Stays from">{day(l.stays_from)}</td><td>{l.note}</td></tr>)}</tbody></table><p className="small">We check official pages before changing a figure, and keep every past version. <Link href={`/${region}/guides/uk-visitor-levies`}>Read the full guide</Link>.</p></section>}
    {cta && <aside className="embed free"><div><strong>{cta[0]}</strong><p>{cta[1]}</p></div><Link className="btn" href={`/${region}/${cta[2]}`}>{cta[3]}</Link></aside>}</Page>;
}
