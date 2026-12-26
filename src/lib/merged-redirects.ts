export const CANONICAL_ORIGIN = "https://rapgenerator.tools";

/** Permanent consolidations. Keys never include a trailing slash. Targets are clean canonical paths. */
export const MERGED_REDIRECTS = {
  "/ai-rap-generator": "/",
  "/rap-song-generator": "/",
  "/ai-rap-song-generator": "/",
  "/rap-lyrics-generator": "/",
  "/ai-rap-lyrics-generator": "/",
  "/rap-song-lyrics-generator": "/",
  "/rap-hook-generator": "/rap-line-generator",
  "/rap-punchline-generator": "/rap-line-generator",
  "/rap-verse-generator": "/rap-line-generator",
  "/bars-generator": "/rap-line-generator",
  "/rap-prompt-generator": "/rap-line-generator",
  "/ai-roast-generator": "/diss-track-generator",
  "/tribute-rap-generator": "/birthday-rap-generator",
  "/friend-group-rap-generator": "/birthday-rap-generator",
} as const;

export type MergedPath = keyof typeof MERGED_REDIRECTS;

// Fragments are browser-only. The server and sitemap still see a single canonical path.
export const MERGED_TASKS = {
  "/ai-rap-generator": "lyrics",
  "/rap-song-generator": "song",
  "/ai-rap-song-generator": "text",
  "/rap-lyrics-generator": "lyrics",
  "/ai-rap-lyrics-generator": "lyrics",
  "/rap-song-lyrics-generator": "song",
  "/rap-hook-generator": "hook",
  "/rap-punchline-generator": "punchline",
  "/rap-verse-generator": "verse",
  "/bars-generator": "bars",
  "/rap-prompt-generator": "prompt",
  "/ai-roast-generator": "roast",
  "/tribute-rap-generator": "tribute",
  "/friend-group-rap-generator": "friends",
} as const satisfies Record<MergedPath, string>;

export const MERGED_PATHS = Object.keys(MERGED_REDIRECTS) as MergedPath[];

export const RETAINED_TOOL_PATHS = [
  "/",
  "/rap-line-generator",
  "/freestyle-rap-generator",
  "/rap-battle-generator",
  "/diss-track-generator",
  "/birthday-rap-generator",
  "/rap-name-generator",
] as const;

export function stripTrailingSlash(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function mergedRedirectTarget(pathname: string): string | undefined {
  return MERGED_REDIRECTS[stripTrailingSlash(pathname) as MergedPath];
}

export function mergedRedirectUrl(requestUrl: string | URL): URL | undefined {
  const url = new URL(requestUrl);
  const target = mergedRedirectTarget(url.pathname);
  if (!target) return undefined;
  const destination = new URL(target, url.origin);
  destination.search = url.search;
  destination.hash = "write-" + MERGED_TASKS[stripTrailingSlash(url.pathname) as MergedPath];
  return destination;
}

export function nextMergedRedirects() {
  return MERGED_PATHS.flatMap((source) => {
    const destination = MERGED_REDIRECTS[source] + "#write-" + MERGED_TASKS[source];
    return [
      { source, destination, statusCode: 301 as const },
      { source: `${source}/`, destination, statusCode: 301 as const },
    ];
  });
}
