import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/data/profile";
import { estimateTokens } from "@/lib/formatters";
import {
  formatSearchMarkdown,
  searchPortfolio,
  type SearchResultType,
} from "@/lib/search";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

const VALID_TYPES = new Set<string>([
  "all",
  "project",
  "experience",
  "skill",
  "education",
  "achievement",
]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q") ?? searchParams.get("query") ?? "";
  const rawType = (searchParams.get("type") ?? "all").toLowerCase();
  const type = (VALID_TYPES.has(rawType) ? rawType : "all") as
    | SearchResultType
    | "all";
  const rawLimitParam = searchParams.get("limit")?.trim() ?? "";
  const parsedLimit = rawLimitParam ? Number(rawLimitParam) : 20;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20;

  const response = searchPortfolio(query, {
    type,
    limit,
    siteUrl: getSiteUrl(),
  });

  const accept = (request.headers.get("accept") ?? "").toLowerCase();
  const formatParam = (searchParams.get("format") ?? "").toLowerCase();
  const wantsMarkdown =
    formatParam === "md" ||
    formatParam === "markdown" ||
    accept.includes("text/markdown") ||
    (accept.includes("text/plain") && !accept.includes("application/json"));

  if (wantsMarkdown) {
    const markdown = formatSearchMarkdown(response);
    return new NextResponse(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "x-markdown-tokens": String(estimateTokens(markdown)),
        Vary: "Accept",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
        ...CORS_HEADERS,
      },
    });
  }

  return NextResponse.json(response, {
    status: 200,
    headers: {
      Vary: "Accept",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
