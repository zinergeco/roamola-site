import Link from "next/link";
import type { ReactNode } from "react";
import { ICONS } from "@/lib/icons";
import { KINDS } from "@/lib/kinds";
import { parts, Unit } from "./label";
import { CookieSettings } from "./analytics";
export const Icon = ({ n, s = 20 }: { n: string; s?: number }) => <svg className="ic" width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n] ?? ICONS.doc} /></svg>;
export const Logo = ({ href = "/", small }: { href?: string; small?: string }) => <Link href={href} className="logo"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13.5" fill="none" stroke="#fff" strokeWidth="2" /><path d="M15 4 L19 15 L15 26 L11 15 Z" fill="#F6E3A8" /><path d="M4 15 H9 M21 15 H26" stroke="#fff" strokeWidth="2" /></svg>Roamola{small && <small>{small}</small>}</Link>;
export const Field = ({ id, label, hint, children, ...p }: { id: string; label: string; hint?: string; children?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) => { const l = parts(label); return <div className="field"><label htmlFor={id}>{l.text}</label>{hint && <span className="hint" id={`${id}-h`}>{hint}</span>}{children ?? <Unit u={l.unit}><input id={id} name={id} aria-describedby={hint ? `${id}-h` : undefined} {...p} /></Unit>}</div>; };
export const Hero = ({ img, title, text, children }: { img: string; title: string; text?: string; children?: ReactNode }) => <div className="hero"><img src={`/art/${img}.webp`} alt="" /><div className="shade" /><div className="wrap"><h1>{title}</h1>{text && <p className="lead">{text}</p>}{children}</div></div>;
export const Scene = ({ img, title, text, href }: { img: string; title: string; text: string; href: string }) => <Link className="scene" href={href}><img src={`/art/${img}.webp`} alt="" loading="lazy" /><span><strong>{title}</strong><span>{text}</span></span></Link>;
const main = [["plan", "Plan a trip"], ["tools", "Tools"], ["stays", "Stays"], ["services", "Services"], ["guides", "Guides"], ["places", "Places"]] as const;
const later = KINDS.filter((k) => !["stay", "service"].includes(k.key));
export function Header({ region, at }: { region: string; at?: string }) {
  const b = `/${region}`, cur = (p: string) => (at === p ? { "aria-current": "page" as const } : {});
  return <header className="top"><a className="skip" href="#main">Skip to content</a><div className="wrap"><Logo href={b} small={region.toUpperCase()} />
    <nav className="links" aria-label="Main">{main.map(([p, t]) => <Link key={p} href={`${b}/${p}`} {...cur(p)}>{t}</Link>)}<details className="more"><summary>More</summary><div>{later.map((k) => <Link key={k.path} href={`${b}/${k.path}`}>{k.many}</Link>)}<Link href={`${b}/free`}>Free guides</Link></div></details><Link href={`${b}/for-business`} {...cur("for-business")}>For business</Link></nav>
    <Link className="btn s login" style={{ color: "#fff", borderColor: "#8FB3C9" }} href="/account">My account</Link>
    <details className="burger"><summary><Icon n="menu" s={24} />Menu</summary><nav aria-label="Menu">{main.map(([p, t]) => <Link key={p} href={`${b}/${p}`}>{t}</Link>)}{later.map((k) => <Link key={k.path} href={`${b}/${k.path}`}>{k.many}</Link>)}<Link href={`${b}/free`}>Free guides</Link><Link href={`${b}/grow`}>Grow with Zinerge</Link><Link href={`${b}/for-business`}>For business</Link><Link className="btn" href="/account">My account</Link></nav></details></div></header>;
}
export function Footer({ region }: { region: string }) {
  const b = `/${region}`, L = ({ h, c }: { h: string; c: ReactNode }) => <Link href={h.startsWith("/") ? h : `${b}/${h}`}>{c}</Link>;
  return <footer className="site"><div className="wrap"><div className="col"><Logo href={b} small={region.toUpperCase()} /><p className="small" style={{ color: "#C9DCE8" }}>Roamola introduces travellers, businesses and buyers. It doesn&apos;t sell holidays, hold guests&apos; money or give investment advice.</p><p className="small" style={{ color: "#C9DCE8" }}>Roamola is a trading name of Zinerge Limited.</p></div>
    <div><strong>Travel</strong><L h="plan" c="Trip planner" /><L h="stays" c="Stays" /><L h="group-trips" c="Group trips" /><L h="planners" c="Holiday planners" /><L h="places" c="Places" /></div>
    <div><strong>Business</strong><L h="for-business" c="Portals" /><L h="services" c="Services" /><L h="venues" c="Venues" /><L h="jobs" c="Jobs" /><L h="buy" c="Businesses for sale" /></div>
    <div><strong>Learn</strong><L h="tools" c="All tools" /><L h="guides" c="Guides" /><L h="free" c="Free guides" /><L h="grow" c="Grow with Zinerge" /></div>
    <div><strong>Roamola</strong><L h="contact" c="Contact" /><L h="how-we-earn" c="How we earn" /><L h="privacy" c="Privacy" /><L h="terms" c="Terms" /><CookieSettings /></div></div></footer>;
}
export function Tabbar({ region, at }: { region: string; at?: string }) {
  const b = `/${region}`, T = [["", "home", "Home"], ["plan", "map", "Plan"], ["tools", "coin", "Tools"], ["stays", "bed", "Stays"]] as const;
  return <nav className="tabbar" aria-label="Quick links">{T.map(([p, i, t]) => <Link key={p} href={p ? `${b}/${p}` : b} {...(at === p ? { "aria-current": "page" as const } : {})}><Icon n={i} s={22} />{t}</Link>)}<Link href="/account"><Icon n="user" s={22} />Account</Link></nav>;
}
export const Page = ({ region, at, hero, children }: { region: string; at?: string; hero?: ReactNode; children: ReactNode }) => <div className="has-tabs"><Header region={region} at={at} />{hero}<main id="main" className="wrap main">{children}</main><Footer region={region} /><Tabbar region={region} at={at} /></div>;
export const Bars = ({ rows, alt }: { rows: { name: string; value: number; label: string }[]; alt: string }) => { const max = Math.max(1, ...rows.map((r) => r.value)); return <div className="fchart" role="img" aria-label={`${alt}: ${rows.map((r) => `${r.name} ${r.label}`).join(", ")}`}>{rows.map((r) => <div key={r.name}><span>{r.name}</span><i style={{ width: `${(r.value / max) * 100}%` }} /><span className="num">{r.label}</span></div>)}</div>; };
export const Chip = ({ k = "", children }: { k?: string; children: ReactNode }) => <span className={`chip ${k}`}>{children}</span>;
export const Kpi = ({ label, value, sub, href }: { label: string; value: ReactNode; sub: ReactNode; href?: string }) => { const c = <><span className="small">{label}</span><span className="kpi num">{value}</span><span className="small">{sub}</span></>; return href ? <Link href={href} className="box tight" style={{ textDecoration: "none", color: "inherit" }}>{c}</Link> : <div className="box tight">{c}</div>; };
export function Shell({ title, who, nav, at, dark, children }: { title: string; who: string; nav: [string, string, string][]; at: string; dark?: boolean; children: ReactNode }) {
  const links = <><span className="who">{who}</span><nav aria-label={title}>{nav.map(([h, i, t]) => <Link key={h} href={h} {...(at === h ? { "aria-current": "page" as const } : {})}><Icon n={i} />{t}</Link>)}</nav><Link href="/logout" className="who out" prefetch={false}>Log out</Link></>;
  return <div className={`shell${dark ? " dark" : ""}`}><a className="skip" href="#main">Skip to content</a><aside className="side"><div className="row between"><Logo href="/uk" /><details className="sidemenu"><summary><Icon n="menu" s={24} />Menu</summary><div>{links}</div></details></div><div className="sidefull">{links}</div></aside><main id="main" className="work">{children}</main></div>;
}
