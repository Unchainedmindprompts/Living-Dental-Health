import { NextResponse, type NextRequest } from "next/server";
import {
  DISCOVERY_LINK_HEADER,
  isNegotiablePath,
  prefersMarkdown,
} from "./lib/markdown-negotiation";

function isCanonicalHost(host: string | null): boolean {
  if (!host) return true;
  const clean = host.split(":")[0].toLowerCase();
  return clean === "livingdentalhealth.com";
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host");
  const { pathname } = request.nextUrl;
  const method = request.method;
  const negotiate = isNegotiablePath(pathname);

  if ((method === "GET" || method === "HEAD") && negotiate) {
    const wantsMd =
      pathname.endsWith(".md") ||
      prefersMarkdown(request.headers.get("accept"));
    if (wantsMd) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = "/api/markdown";
      rewriteUrl.search = `?pathname=${encodeURIComponent(pathname)}`;
      return NextResponse.rewrite(rewriteUrl);
    }
  }

  const response = NextResponse.next();
  if (negotiate) {
    response.headers.set(
      "Vary",
      "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept"
    );
    response.headers.set("Link", DISCOVERY_LINK_HEADER);
  }
  if (!isCanonicalHost(host)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
