import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Page } from "@/components/ui";
import { MagnetForm } from "@/components/lead-forms";
import { one } from "@/lib/db";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ region: string; slug: string }> };
const get = (r: string, s: string) => one<{ title: string; summary: string; body: string; audience: string }>("select title, summary, body, audience from magnet where region = $1 and slug = $2 and published", [r, s]);
export async function generateMetadata({ params }: P): Promise<Metadata> { const { region, slug } = await params, m = await get(region, slug); return m ? { title: m.title, description: m.summary, alternates: { canonical: `/${region}/free/${slug}` } } : {}; }
export default async function Magnet({ params }: P) { const region = await regionOf(params), { slug } = await params, m = await get(region, slug); if (!m) notFound(); const parts = [...m.body.matchAll(/^## (.+)$/gm)].map((x) => x[1]!); return <Page region={region}><div className="split"><div className="col"><span className="small">Free guide. {m.audience}</span><h1>{m.title}</h1><p className="lead">{m.summary}</p>{parts.length > 0 && <><h2>What&apos;s inside</h2><ul style={{ paddingLeft: 22 }} className="col g8">{parts.map((p) => <li key={p}>{p}</li>)}</ul></>}</div><div className="box"><h2>Where should we send it?</h2><MagnetForm region={region} slug={slug} /></div></div></Page>; }
