const NON_NEGOTIATED_EXT =
  /\.(?:png|jpe?g|webp|avif|svg|gif|mp4|webm|pdf|xml|json|txt|css|js|mjs|ico|woff2?|map)$/i;

export const DISCOVERY_LINK_HEADER =
  '<https://livingdentalhealth.com/llms.txt>; rel="llms-txt", <https://livingdentalhealth.com/.well-known/agent.json>; rel="service-desc"';

export function isNegotiablePath(pathname: string): boolean {
  if (
    pathname.startsWith("/api/") ||
    pathname === "/api" ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/.well-known/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/agent.json" ||
    pathname === "/agents.json" ||
    pathname === "/googlea166372e2c9a8875.html"
  ) {
    return false;
  }
  if (pathname.endsWith(".md")) return true;
  return !NON_NEGOTIATED_EXT.test(pathname);
}

export function normalizeNegotiatedPathname(rawPathname: string): string {
  let pathname = rawPathname || "/";
  if (pathname === "/index.md" || pathname === "/.md") {
    return "/";
  }
  if (pathname.endsWith(".md")) {
    pathname = pathname.slice(0, -3) || "/";
  }
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.replace(/\/+$/, "") || "/";
  }
  return pathname;
}

/**
 * RFC 9110 Accept header quality-value check for `text/markdown`.
 * Returns true only when `text/markdown` is explicitly requested (`q > 0`)
 * and is preferred over (or ahead of an equal-q) `text/html` / `application/xhtml+xml`.
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  let mdQ = -1;
  let mdPos = Infinity;
  let htmlQ = -1;
  let htmlPos = Infinity;

  const ranges = acceptHeader.split(",");
  for (let i = 0; i < ranges.length; i++) {
    const parts = ranges[i]
      .trim()
      .split(";")
      .map((s) => s.trim());
    const mediaType = parts[0]?.toLowerCase();
    if (!mediaType) continue;
    let q = 1;
    for (let j = 1; j < parts.length; j++) {
      const [k, v] = parts[j].split("=").map((s) => s.trim());
      if (k?.toLowerCase() === "q" && v !== undefined) {
        const parsed = Number.parseFloat(v);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }
    if (mediaType === "text/markdown" || mediaType === "text/x-markdown") {
      if (q > mdQ) {
        mdQ = q;
        mdPos = i;
      }
    } else if (
      mediaType === "text/html" ||
      mediaType === "application/xhtml+xml"
    ) {
      if (q > htmlQ) {
        htmlQ = q;
        htmlPos = i;
      }
    }
  }

  if (mdQ <= 0) return false;
  if (htmlQ < 0) return true;
  if (mdQ > htmlQ) return true;
  if (mdQ === htmlQ) return mdPos < htmlPos;
  return false;
}
