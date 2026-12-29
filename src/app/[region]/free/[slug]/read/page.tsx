import { Count } from "@/components/analytics";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Page } from "@/components/ui";
import { PrintButton } from "@/components/forms";
import { one } from "@/lib/db";
import { sha } from "@/lib/auth";
import { toHtml } from "@/lib/articles";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
export const metadata = { robots: "noindex" };
export default async function Read({ params, searchParams }: { params: Promise<{ region: string; slug: string }>; searchParams: Promise<{ k?: string }> }) { const region = await regionOf(params), { slug } = await params, m = await one<{ title: string; summary: string; body: string }>("select title, summary, body from magnet where region = $1 and slug = $2 and published", [region, slug]); if (!m) notFound(); if ((await searchParams).k !== sha(`guide:${slug}`).slice(0, 16)) redirect(`/${region}/free/${slug}`); const { html } = await toHtml(m.body, region, slug); return <Page region={region}><Count event="guide_open" details={{ guide: slug }} /><article className="narrow col g24" style={{ margin: "0 auto", width: "100%" }}><h1>{m.title}</h1><p className="lead">{m.summary}</p><PrintButton /><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /><aside className="embed free noprint"><div><strong>Want a hand with this?</strong><p>Zinerge, the agency behind Roamola, does this work for places to stay and restaurants.</p></div><Link className="btn" href={`/${region}/grow?for=${slug}`}>Ask for a free check</Link></aside></article></Page>; }
