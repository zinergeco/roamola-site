// Google Analytics. Its script loads only after a visitor accepts (src/lib/analytics.ts).
const G = " https://*.google-analytics.com https://*.googletagmanager.com";
const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Content-Security-Policy", value: "default-src 'self'; img-src 'self' data: blob:" + G + "; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://*.googletagmanager.com" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "") + "; font-src 'self'; connect-src 'self'" + G + " https://*.analytics.google.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];
export default {
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  experimental: { serverActions: { allowedOrigins: ["roamola.com", "www.roamola.com"], bodySizeLimit: "4mb" } },
  async headers() { return [{ source: "/:path*", headers }, { source: "/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] }]; },
  // The UK is the only country open, so the front door goes there. When a second opens, "/" becomes a country chooser.
  async redirects() { return [{ source: "/", destination: "/uk", permanent: false }]; },
};
