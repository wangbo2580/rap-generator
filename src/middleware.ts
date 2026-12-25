import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { mergedRedirectUrl } from "@/lib/merged-redirects";

const CANONICAL_HOST = "rapgenerator.tools";
const LEGACY_WORKER_HOST = "rap-generator.wbo861496.workers.dev";

export function middleware(request: NextRequest) {
  const hostname = request.nextUrl.hostname;
  const merged = mergedRedirectUrl(request.url);
  if (merged) {
    if (hostname === `www.${CANONICAL_HOST}` || hostname === LEGACY_WORKER_HOST) {
      merged.hostname = CANONICAL_HOST;
      merged.protocol = "https:";
      merged.port = "";
    }
    return NextResponse.redirect(merged, 301);
  }

  if (request.nextUrl.pathname.length > 1 && request.nextUrl.pathname.endsWith("/")) {
    const stripped = request.nextUrl.clone();
    stripped.pathname = request.nextUrl.pathname.slice(0, -1);
    return NextResponse.redirect(stripped, 308);
  }

  // Retired page: /faq now lives in the homepage answer section.
  if (request.nextUrl.pathname === "/faq" || request.nextUrl.pathname === "/faq/") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    if (hostname === `www.${CANONICAL_HOST}` || hostname === LEGACY_WORKER_HOST) {
      homeUrl.hostname = CANONICAL_HOST;
      homeUrl.protocol = "https:";
      homeUrl.port = "";
    }
    return NextResponse.redirect(homeUrl, 301);
  }

  if (hostname !== `www.${CANONICAL_HOST}` && hostname !== LEGACY_WORKER_HOST) {
    return NextResponse.next();
  }

  const canonicalUrl = request.nextUrl.clone();
  canonicalUrl.hostname = CANONICAL_HOST;
  canonicalUrl.protocol = "https:";
  canonicalUrl.port = "";

  return NextResponse.redirect(canonicalUrl, 308);
}

export const config = {
  matcher: "/:path*",
};
