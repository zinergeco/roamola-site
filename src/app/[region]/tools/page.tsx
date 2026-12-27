import Link from "next/link";
import { Page, Hero, Icon } from "@/components/ui";
import { TOOLS } from "@/lib/tools";
import { regionOf } from "@/lib/region";
export const metadata = { title: "Free travel and hospitality tools", description: "Eleven free calculators and checkers: visitor levy, trip cost, host rules, direct bookings, menu prices and more. No sign-up.", alternates: { canonical: "/uk/tools" } };
export default async function Tools({ params }: { params: Promise<{ region: string }> }) {
  const region = await regionOf(params), groups = [...new Set(TOOLS.map((t) => t.group))];
  return <Page region={region} at="tools" hero={<Hero img="viaduct" title="Tools that do the sums" text="Free, no sign-up. Every rule shows where it came from and when we checked." />}>{groups.map((g) => <section className="col" key={g}><h2>{g}</h2><div className="grid">{TOOLS.filter((t) => t.group === g).map((t) => <Link key={t.slug} href={`/${region}/tools/${t.slug}`} className="box" style={{ textDecoration: "none", color: "inherit" }}><span className="tile"><Icon n={t.icon} /></span><h3>{t.title}</h3><p className="txt">{t.text}</p></Link>)}</div></section>)}</Page>;
}
