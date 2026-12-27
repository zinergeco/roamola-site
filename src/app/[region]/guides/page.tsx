import Link from "next/link";
import { Page, Hero } from "@/components/ui";
import { q } from "@/lib/db";
import { regionOf } from "@/lib/region";
import type { Article } from "@/lib/articles";
export const dynamic = "force-dynamic";
export const metadata = { title: "Guides", description: "Short, sourced guides to UK travel rules, direct bookings and buying a hospitality business.", alternates: { canonical: "/uk/guides" } };
export default async function Guides({ params, searchParams }: { params: Promise<{ region: string }>; searchParams: Promise<{ topic?: string }> }) {
  const region = await regionOf(params), { topic } = await searchParams, all = await q<Article>("select slug, title, summary, image, category from article where status = 'published' and region = $1 order by published_at desc, id", [region]), topics = [...new Set(all.map((a) => a.category))], list = topic ? all.filter((a) => a.category === topic) : all;
  return <Page region={region} at="guides" hero={<Hero img="loch" title="Guides that show their sources" text="Written to answer one question each." />}><nav className="row" aria-label="Topics"><Link className={`btn mini ${topic ? "s" : ""}`} href={`/${region}/guides`}>All</Link>{topics.map((t) => <Link key={t} className={`btn mini ${t === topic ? "" : "s"}`} href={`/${region}/guides?topic=${encodeURIComponent(t)}`}>{t}</Link>)}</nav><div className="grid">{list.map((p) => <Link className="card" key={p.slug} href={`/${region}/guides/${p.slug}`}><img src={p.image} alt="" loading="lazy" /><div><span className="small">{p.category}</span><h2>{p.title}</h2><p className="small">{p.summary}</p></div></Link>)}</div></Page>;
}
