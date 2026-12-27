import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Page, Chip } from "@/components/ui";
import { one, q } from "@/lib/db";
import { me, SITE } from "@/lib/auth";
import { minutes, toHtml, type Article } from "@/lib/articles";
import { day } from "@/lib/calc";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
type P = { params: Promise<{ region: string; slug: string }> };
const get = async (region: string, slug: string) => { const a = await one<Article>("select * from article where region = $1 and slug = $2", [region, slug]); if (!a) return null; if (a.status === "published") return a; const p = await me(); return p && p.role !== "member" ? a : null; };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { region, slug } = await params, a = await get(region, slug); return a ? { title: a.title, description: a.summary, alternates: { canonical: `/${region}/guides/${slug}` }, openGraph: { title: a.title, description: a.summary, images: [a.image], type: "article" }, ...(a.status === "draft" ? { robots: "noindex" } : {}) } : {}; }
export default async function Guide({ params }: P) {
  const region = await regionOf(params), { slug } = await params, a = await get(region, slug); if (!a) notFound();
  const { html, paid } = await toHtml(a.body, region, a.slug), more = await q<Article>("select slug, title, summary, image, category from article where status = 'published' and region = $1 and slug <> $2 order by (category = $3) desc, published_at desc limit 3", [region, slug, a.category]);
  const sources = a.sources.split("\n").map((s) => s.split("|").map((x) => x.trim())).filter((s) => s[0]), date = (a.published_at ?? a.updated_at).toISOString();
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.summary, image: SITE + a.image, datePublished: date, dateModified: a.updated_at.toISOString(), author: { "@type": "Organization", name: "Roamola" }, publisher: { "@type": "Organization", name: "Roamola" }, mainEntityOfPage: `${SITE}/${region}/guides/${slug}` };
  return <Page region={region} at="guides"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    <article className="narrow col g24" style={{ margin: "0 auto", width: "100%" }}><div className="col"><div className="row"><Link href={`/${region}/guides`}>Guides</Link><Chip k="info">{a.category}</Chip>{a.status === "draft" && <Chip k="warn">Draft preview</Chip>}</div><h1 style={{ fontSize: "clamp(32px,5vw,48px)" }}>{a.title}</h1><p className="lead">{a.summary}</p><p className="small">Updated {day(a.updated_at)}. {minutes(a.body)} minute read.</p>{paid && <p className="msg info">Some links here earn us commission if you book. It doesn&apos;t change your price or what we recommend. <Link href={`/${region}/how-we-earn`}>How we earn</Link></p>}</div>
      <img src={a.image} alt={a.image_alt} style={{ width: "100%", aspectRatio: "16/8", objectFit: "cover", borderRadius: 14 }} /><div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {sources.length > 0 && <section className="col g8"><h2>Sources</h2><ul style={{ paddingLeft: 22 }}>{sources.map(([n, u]) => <li key={n}>{u && /^https:\/\//.test(u) ? <a href={u} rel="noopener">{n}</a> : n}</li>)}</ul></section>}</article>
    {more.length > 0 && <section className="col"><h2>Read next</h2><div className="grid">{more.map((p) => <Link className="card" key={p.slug} href={`/${region}/guides/${p.slug}`}><img src={p.image} alt="" loading="lazy" /><div><h3>{p.title}</h3><p className="small">{p.summary}</p></div></Link>)}</div></section>}</Page>;
}
