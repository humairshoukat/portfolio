import { NextResponse, type NextRequest } from "next/server";
import { profile } from "@/data/profile";

const VALID_PROJECT_SLUGS = new Set(profile.projects.map((p) => p.slug));

const ROOT_DISCOVERY_LINKS = [
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</llms.txt>; rel="alternate"; type="text/markdown"',
  '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</api/profile.json>; rel="alternate"; type="application/json"',
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
].join(", ");

const KNOWN_EXACT_ROUTES = new Set([
  "/",
  "/docs",
  "/llms.txt",
  "/openapi.json",
  "/robots.txt",
  "/sitemap.xml",
]);

function markdownNotFoundResponse(pathname: string, origin: string) {
  const body = [
    "# 404 — Page Not Found",
    "",
    `The requested path \`${pathname}\` does not exist on this site.`,
    "",
    "## Available Resources",
    "",
    `- [Full LLM Markdown Dossier](${origin}/llms.txt)`,
    `- [API & Agent Documentation](${origin}/docs)`,
    `- [OpenAPI 3.1 Specification](${origin}/openapi.json)`,
    `- [XML Sitemap](${origin}/sitemap.xml)`,
    `- [Home](${origin}/)`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 404,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      Link: ROOT_DISCOVERY_LINKS,
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function jsonNotFoundResponse(pathname: string, origin: string) {
  return new NextResponse(
    JSON.stringify(
      {
        type: `${origin}/docs#errors`,
        title: "Not Found",
        status: 404,
        code: "route_not_found",
        detail: `The requested path '${pathname}' does not exist.`,
        resolution: `Explore available pages and endpoints via ${origin}/llms.txt, ${origin}/openapi.json, or ${origin}/sitemap.xml.`,
      },
      null,
      2
    ),
    {
      status: 404,
      headers: {
        "Content-Type": "application/problem+json; charset=utf-8",
        Vary: "Accept",
        Link: ROOT_DISCOVERY_LINKS,
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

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

  // Skip API and well-known routes (handled natively by their own route handlers)
  if (pathname.startsWith("/api/") || pathname.startsWith("/.well-known/")) {
    return NextResponse.next();
  }

  // Individual project routes: /projects/:slug and /projects/:slug.md
  if (pathname.startsWith("/projects/")) {
    const rawSegment = pathname.slice("/projects/".length).replace(/\/+$/, "");
    if (rawSegment && !rawSegment.includes("/")) {
      const isMdExtension = rawSegment.toLowerCase().endsWith(".md");
      const slug = isMdExtension ? rawSegment.slice(0, -3) : rawSegment;

      if (!VALID_PROJECT_SLUGS.has(slug)) {
        if (wantsMarkdown || isMdExtension) {
          return markdownNotFoundResponse(pathname, request.nextUrl.origin);
        }
        if (wantsJson) {
          return jsonNotFoundResponse(pathname, request.nextUrl.origin);
        }
        return NextResponse.next();
      }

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

  // /docs Markdown negotiation
  if (pathname === "/docs" || pathname === "/docs.md") {
    if (pathname === "/docs.md" || wantsMarkdown) {
      const url = request.nextUrl.clone();
      url.pathname = "/llms.txt";
      const response = NextResponse.rewrite(url);
      response.headers.set("Vary", "Accept");
      response.headers.set("Link", ROOT_DISCOVERY_LINKS);
      return response;
    }
    if (wantsJson) {
      const url = request.nextUrl.clone();
      url.pathname = "/openapi.json";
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

  // Agent-friendly 404s for unknown paths
  if (!KNOWN_EXACT_ROUTES.has(pathname)) {
    if (wantsMarkdown) {
      return markdownNotFoundResponse(pathname, request.nextUrl.origin);
    }
    if (wantsJson) {
      return jsonNotFoundResponse(pathname, request.nextUrl.origin);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|logos/|favicon\\.ico|icon\\.svg|apple-icon|opengraph-image|Humair_Shoukat_Resume\\.pdf).*)",
  ],
};
