import "./globals.css";
import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/auth";
export const metadata: Metadata = { metadataBase: new URL(SITE), title: { default: "Roamola: UK travel and hospitality, with the real cost shown", template: "%s | Roamola" }, description: "Free tools, checked rules and direct contact for travellers, places to stay and hospitality businesses.", openGraph: { siteName: "Roamola", images: ["/art/night.webp"], locale: "en_GB", type: "website" } };
export const viewport: Viewport = { themeColor: "#071A2E", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Root({ children }: { children: React.ReactNode }) { return <html lang="en-GB"><body>{children}</body></html>; }
