import { SITE } from "@/lib/auth";
export default function robots() { return { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/admin", "/go/", "/api/", "/login", "/signup", "/reset/", "/setup"] }, sitemap: `${SITE}/sitemap.xml` }; }
