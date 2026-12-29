import { Analytics } from "@/components/analytics";
export default async function RegionLayout({ children, params }: { children: React.ReactNode; params: Promise<{ region: string }> }) { const { region } = await params; return <>{children}<Analytics base={`/${region}`} /></>; }
