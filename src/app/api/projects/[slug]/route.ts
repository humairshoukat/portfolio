import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl, profile } from "@/data/profile";
import { estimateTokens, formatProjectMarkdown } from "@/lib/formatters";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug: rawSlug } = await context.params;
  const cleanSlug = rawSlug.replace(/\.md$/i, "").toLowerCase();
  const project = profile.projects.find(
    (item) => item.slug.toLowerCase() === cleanSlug
  );

  if (!project) {
    const slugs = profile.projects.map((p) => p.slug);
    return new NextResponse(
      JSON.stringify(
        {
          title: "Project Not Found",
          status: 404,
          code: "project_not_found",
          detail: `Project '${cleanSlug}' does not exist.`,
          resolution: `Choose one of the available slugs: ${slugs.join(", ")}.`,
          availableSlugs: slugs,
        },
        null,
        2
      ),
      {
        status: 404,
        headers: {
          "Content-Type": "application/problem+json; charset=utf-8",
          ...CORS_HEADERS,
        },
      }
    );
  }

  const siteUrl = getSiteUrl();
  const formatParam = (request.nextUrl.searchParams.get("format") ?? "").toLowerCase();
  const accept = (request.headers.get("accept") ?? "").toLowerCase();
  const wantsJson =
    formatParam === "json" ||
    (formatParam !== "markdown" &&
      formatParam !== "md" &&
      accept.includes("application/json") &&
      !accept.includes("text/markdown"));

  if (wantsJson) {
    const base = siteUrl.replace(/\/+$/, "");
    return NextResponse.json(
      {
        ...project,
        specUrl: `${base}/projects/${project.slug}`,
        markdownUrl: `${base}/projects/${project.slug}.md`,
      },
      {
        status: 200,
        headers: {
          Vary: "Accept",
          "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          ...CORS_HEADERS,
        },
      }
    );
  }

  const markdown = formatProjectMarkdown(project, siteUrl, profile);
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(estimateTokens(markdown)),
      Link: `</projects/${project.slug}>; rel="canonical", </llms.txt>; rel="describedby"; type="text/markdown"`,
      Vary: "Accept",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
