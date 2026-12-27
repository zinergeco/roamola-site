import { notFound } from "next/navigation";
import { Page } from "@/components/ui";
import { Planner } from "@/components/planner";
import { plannerProps } from "@/lib/planner/page-data";
import { PlanSchema } from "@/lib/planner/plan";
import { one } from "@/lib/db";
import { regionOf } from "@/lib/region";
export const dynamic = "force-dynamic";
export const metadata = { title: "Shared trip", robots: "noindex, nofollow", referrer: "no-referrer" as const };
export default async function Shared({ params }: { params: Promise<{ region: string; trip: string }> }) { const region = await regionOf(params), { trip } = await params; if (!/^[\w-]{20,40}$/.test(trip)) notFound(); const r = await one<{ plan: unknown }>("select plan from trip where slug = $1 and region = $2 and expires_at > now()", [trip, region]), p = PlanSchema.safeParse(r?.plan); if (!p.success) notFound(); return <Page region={region} at="plan"><h1>Shared trip</h1><Planner {...await plannerProps(region)} initial={p.data} shared /></Page>; }
