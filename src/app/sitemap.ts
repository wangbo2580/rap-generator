import type { MetadataRoute } from "next";

// Date of the latest substantive page edit. Never refresh dates at build time.
const modified = {
  "": "2026-12-18",
  "/ai-rap-generator": "2026-12-18",
  "/rap-song-generator": "2026-11-15",
  "/ai-rap-song-generator": "2026-11-15",
  "/birthday-rap-generator": "2026-11-15",
  "/tribute-rap-generator": "2026-11-15",
  "/friend-group-rap-generator": "2026-11-15",
  "/rap-line-generator": "2026-12-12",
  "/rap-hook-generator": "2026-12-13",
  "/rap-punchline-generator": "2026-12-12",
  "/rap-verse-generator": "2026-12-15",
  "/rap-lyrics-generator": "2026-12-18",
  "/ai-rap-lyrics-generator": "2026-12-16",
  "/rap-song-lyrics-generator": "2026-11-15",
  "/freestyle-rap-generator": "2026-12-18",
  "/bars-generator": "2026-12-15",
  "/rap-prompt-generator": "2026-12-14",
  "/rap-battle-generator": "2026-12-18",
  "/diss-track-generator": "2026-12-18",
  "/ai-roast-generator": "2026-09-19",
  "/rap-name-generator": "2026-09-19",
  "/examples": "2026-12-14",
  "/pricing": "2026-11-15",
  "/license": "2026-10-09",
  "/faq": "2026-12-17",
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
    url: `https://rapgenerator.tools${route}`,
    lastModified,
    changeFrequency: !route || route.includes("generator") ? "weekly" : "monthly",
    priority: !route ? 1 : route.includes("generator") ? 0.9 : 0.6,
  }));
}
