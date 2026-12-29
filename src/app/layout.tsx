import "./globals.css";
import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/auth";
// The code proves to Google Search Console that we own the site. Removing it ends our access there.
export const metadata: Metadata = { metadataBase: new URL(SITE), verification: { google: "jI91mLDZYSUa_6Tca1Em4i7ONLyl47Jwc1cwGNM9MKE" }, title: { default: "Roamola: UK travel and hospitality, with the real cost shown", template: "%s | Roamola" }, description: "Free tools, checked rules and direct contact for travellers, places to stay and hospitality businesses.", openGraph: { siteName: "Roamola", images: ["/art/night.webp"], locale: "en_GB", type: "website" } };
export const viewport: Viewport = { themeColor: "#071A2E", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Root({ children }: { children: React.ReactNode }) { return <html lang="en-GB"><body>{children}</body></html>; }
