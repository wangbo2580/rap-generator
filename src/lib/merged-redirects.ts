export const CANONICAL_ORIGIN = "https://rapgenerator.tools";

/** Permanent consolidations. Keys never include a trailing slash. */
export const MERGED_REDIRECTS = {
  "/ai-rap-generator": "/?task=lyrics",
  "/rap-song-generator": "/?task=song",
  "/ai-rap-song-generator": "/?task=text",
  "/rap-lyrics-generator": "/?task=lyrics",
  "/ai-rap-lyrics-generator": "/?task=lyrics",
  "/rap-song-lyrics-generator": "/?task=song",
  "/rap-hook-generator": "/rap-line-generator?mode=hook",
  "/rap-punchline-generator": "/rap-line-generator?mode=punchline",
  "/rap-verse-generator": "/rap-line-generator?mode=verse",
  "/bars-generator": "/rap-line-generator?mode=bars",
  "/rap-prompt-generator": "/rap-line-generator?mode=prompt",
  "/ai-roast-generator": "/diss-track-generator?angle=roast",
  "/tribute-rap-generator": "/birthday-rap-generator?occasion=tribute",
  "/friend-group-rap-generator": "/birthday-rap-generator?occasion=friends",
} as const;

export type MergedPath = keyof typeof MERGED_REDIRECTS;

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
  url.searchParams.forEach((value, key) => {
    if (!destination.searchParams.has(key)) destination.searchParams.append(key, value);
  });
  return destination;
}

export function nextMergedRedirects() {
  return MERGED_PATHS.flatMap((source) => {
    const destination = MERGED_REDIRECTS[source];
    return [
      { source, destination, statusCode: 301 as const },
      { source: `${source}/`, destination, statusCode: 301 as const },
    ];
  });
}
