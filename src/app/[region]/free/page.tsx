import Link from "next/link";
import { Page, Hero } from "@/components/ui";
import { q } from "@/lib/db";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
export const metadata = { title: "Free guides and checklists", description: "Practical checklists for hosts and buyers: 2027 deadlines, direct bookings and questions to ask before you buy.", alternates: { canonical: "/uk/free" } };
export default async function Free({ params }: { params: Promise<{ region: string }> }) { const region = await regionOf(params), list = await q<{ slug: string; title: string; summary: string; audience: string }>("select slug, title, summary, audience from magnet where published and region = $1 order by id", [region]); return <Page region={region} hero={<Hero img="light" title="Free guides you can use today" text="Checklists and templates, not sales brochures." />}><div className="grid big">{list.map((m) => <Link key={m.slug} href={`/${region}/free/${m.slug}`} className="box" style={{ textDecoration: "none", color: "inherit" }}><span className="small">{m.audience}</span><h2>{m.title}</h2><p className="txt">{m.summary}</p></Link>)}</div></Page>; }
