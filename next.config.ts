import type { NextConfig } from "next";
import { nextMergedRedirects } from "./src/lib/merged-redirects";

import("@opennextjs/cloudflare").then(({ initOpenNextCloudflareForDev }) =>
  initOpenNextCloudflareForDev(),
);

const analyticsScriptSrc = [
  "script-src 'self' 'unsafe-inline'",
  "https://www.googletagmanager.com",
  "https://*.google-analytics.com",
  "https://www.clarity.ms",
  "https://*.clarity.ms",
  "https://static.cloudflareinsights.com",
  "https://cloudflareinsights.com",
  "https://plausible.shipsolo.io",
].join(" ");

const privateInboxHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: `frame-ancestors 'none'; ${analyticsScriptSrc}` },
  { key: "Referrer-Policy", value: "no-referrer" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  skipTrailingSlashRedirect: true,
  async redirects() {
    return nextMergedRedirects();
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: analyticsScriptSrc }],
      },
      { source: "/admin/feedback", headers: privateInboxHeaders },
      { source: "/api/admin/feedback", headers: privateInboxHeaders },
    ];
  },
};

export default nextConfig;
