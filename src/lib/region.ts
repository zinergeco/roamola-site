import { notFound } from "next/navigation";
// Every public page sits under a country: /uk today. To open another, add it here with its own content.
export const REGIONS = { uk: { name: "United Kingdom", short: "UK", currency: "GBP", lang: "en-GB" } } as const;
export type Region = keyof typeof REGIONS;
export const DEFAULT: Region = "uk";
export async function regionOf(params: Promise<{ region: string }>): Promise<Region> { const { region } = await params; if (!Object.hasOwn(REGIONS, region)) notFound(); return region as Region; }
