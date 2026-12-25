import type { MetadataRoute } from "next";

// Date of the latest substantive page edit. Never refresh dates at build time.
const modified = {
  "/": "2026-12-25",
  "/rap-line-generator": "2026-12-25",
  "/freestyle-rap-generator": "2026-12-18",
  "/rap-battle-generator": "2026-12-19",
  "/diss-track-generator": "2026-12-25",
  "/birthday-rap-generator": "2026-12-25",
  "/rap-name-generator": "2026-12-22",
  "/examples": "2026-12-21",
  "/pricing": "2026-12-21",
  "/license": "2026-12-21",
  "/privacy": "2026-10-09",
  "/terms": "2026-10-09",
  "/acceptable-use": "2026-10-09",
  "/refund": "2026-10-09",
  "/cookie-policy": "2026-10-09",
  "/copyright": "2026-10-09",
  "/disclaimer": "2026-10-09",
  "/contact": "2026-10-09",
};

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(modified).map(([route, lastModified]) => ({
    url: route === "/" ? "https://rapgenerator.tools/" : `https://rapgenerator.tools${route}`,
    lastModified,
    changeFrequency: route === "/" || route.includes("generator") ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.includes("generator") ? 0.9 : 0.6,
  }));
}
