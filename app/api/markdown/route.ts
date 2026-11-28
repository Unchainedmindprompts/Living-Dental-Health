import { NextResponse, type NextRequest } from "next/server";
import { DISCOVERY_LINK_HEADER, renderMarkdownForPath } from "@/lib/markdown";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isCanonicalHost(host: string | null): boolean {
  if (!host) return true;
  const clean = host.split(":")[0].toLowerCase();
  return clean === "livingdentalhealth.com";
}

function handle(request: NextRequest, headOnly: boolean): NextResponse {
  const rawPathname = request.nextUrl.searchParams.get("pathname") || "/";
  const result = renderMarkdownForPath(rawPathname);
  const headers = new Headers({
    "Content-Type": "text/markdown; charset=utf-8",
    Vary: "Accept",
    Link: DISCOVERY_LINK_HEADER,
  });
  if (!isCanonicalHost(request.headers.get("host"))) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return new NextResponse(headOnly ? null : result.body, {
    status: result.status,
    headers,
  });
}

export function GET(request: NextRequest): NextResponse {
  return handle(request, false);
}

export function HEAD(request: NextRequest): NextResponse {
  return handle(request, true);
}
