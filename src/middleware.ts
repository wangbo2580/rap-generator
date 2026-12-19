import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const CANONICAL_HOST = "rapgenerator.tools";
const LEGACY_WORKER_HOST = "rap-generator.wbo861496.workers.dev";

export function middleware(request: NextRequest) {
  const hostname = request.nextUrl.hostname;

  // /faq was merged into the homepage; permanently redirect the retired path to /.
  if (request.nextUrl.pathname === "/faq" || request.nextUrl.pathname === "/faq/") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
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
