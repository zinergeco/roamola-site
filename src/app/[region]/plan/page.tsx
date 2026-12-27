import { Page, Hero } from "@/components/ui";
import { Planner } from "@/components/planner";
import { plannerProps } from "@/lib/planner/page-data";
import { NAMES } from "@/lib/planner/cities";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
export const metadata = { title: "UK trip planner: trains, coaches and stays in one plan", description: "Plan several UK stops in one trip. Check trains, coaches and places to stay, add visitor levies, and print or share a day-by-day itinerary. Free.", alternates: { canonical: "/uk/plan" } };
export default async function PlanPage({ params, searchParams }: { params: Promise<{ region: string }>; searchParams: Promise<{ to?: string }> }) { const region = await regionOf(params), t = (await searchParams).to, props = await plannerProps(region); return <Page region={region} at="plan" hero={<Hero img="viaduct" title="One plan for the whole trip" text="Choose your stops and dates. Check trains, coaches and places to stay for every part, with any visitor levy worked out." />}><Planner {...props} to={t && NAMES.includes(t) ? t : undefined} /></Page>; }
