import { NextResponse, type NextRequest } from "next/server";

const ROOT_DISCOVERY_LINKS = [
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</llms.txt>; rel="alternate"; type="text/markdown"',
  '</api/profile.json>; rel="alternate"; type="application/json"',
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
].join(", ");

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accept = (request.headers.get("accept") ?? "").toLowerCase();

  // Only negotiate Markdown/JSON when client does not prefer HTML
  const prefersHtml = accept.includes("text/html");
  const wantsMarkdown =
    !prefersHtml &&
    (accept.includes("text/markdown") || accept.includes("text/plain"));

  const wantsJson =
    !prefersHtml &&
    !accept.includes("text/markdown") &&
    accept.includes("application/json");

  // Individual project routes: /projects/:slug and /projects/:slug.md
  if (pathname.startsWith("/projects/")) {
    const rawSegment = pathname.slice("/projects/".length).replace(/\/+$/, "");
    if (rawSegment && !rawSegment.includes("/")) {
      const isMdExtension = rawSegment.toLowerCase().endsWith(".md");
      const slug = isMdExtension ? rawSegment.slice(0, -3) : rawSegment;

      if (isMdExtension || wantsMarkdown) {
        const url = request.nextUrl.clone();
        url.pathname = `/api/projects/${slug}`;
        url.searchParams.set("format", "markdown");
        const response = NextResponse.rewrite(url);
        response.headers.set("Vary", "Accept");
        response.headers.set("Link", ROOT_DISCOVERY_LINKS);
        return response;
      }

      if (wantsJson) {
        const url = request.nextUrl.clone();
        url.pathname = `/api/projects/${slug}`;
        url.searchParams.set("format", "json");
        const response = NextResponse.rewrite(url);
        response.headers.set("Vary", "Accept");
        response.headers.set("Link", ROOT_DISCOVERY_LINKS);
        return response;
      }

      const response = NextResponse.next();
      response.headers.set("Vary", "Accept");
      response.headers.set(
        "Link",
        `</projects/${slug}.md>; rel="alternate"; type="text/markdown", ${ROOT_DISCOVERY_LINKS}`
      );
      return response;
    }
  }

  // Root route content negotiation (Humans -> HTML, AI Agents -> Markdown or JSON)
  if (pathname === "/") {
    if (wantsMarkdown) {
      const url = request.nextUrl.clone();
      url.pathname = "/llms.txt";
      const response = NextResponse.rewrite(url);
      response.headers.set("Vary", "Accept");
      response.headers.set("Link", ROOT_DISCOVERY_LINKS);
      return response;
    }

    if (wantsJson) {
      const url = request.nextUrl.clone();
      url.pathname = "/api/profile.json";
      const response = NextResponse.rewrite(url);
      response.headers.set("Vary", "Accept");
      response.headers.set("Link", ROOT_DISCOVERY_LINKS);
      return response;
    }

    const response = NextResponse.next();
    response.headers.set("Vary", "Accept");
    response.headers.set("Link", ROOT_DISCOVERY_LINKS);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/projects/:path*"],
};
