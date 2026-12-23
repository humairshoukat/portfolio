import { NextResponse } from "next/server";
import { getSiteUrl } from "@/data/profile";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

/**
 * RFC 9727 API Catalog (application/linkset+json) for automated agent discovery.
 */
export async function GET() {
  const base = getSiteUrl().replace(/\/+$/, "");

  const linkset = {
    linkset: [
      {
        anchor: `${base}/api/mcp`,
        "service-desc": [
          {
            href: `${base}/.well-known/mcp/server-card.json`,
            type: "application/json",
            title: "MCP Server Card (Read-Only JSON-RPC 2.0)",
          },
        ],
        "service-doc": [
          {
            href: `${base}/llms.txt`,
            type: "text/markdown",
            title: "Full LLM Markdown Dossier",
          },
        ],
      },
      {
        anchor: `${base}/api/ask`,
        "service-doc": [
          {
            href: `${base}/llms.txt`,
            type: "text/markdown",
            title: "Grounded RAG Q&A API (?q=<question>)",
          },
        ],
      },
      {
        anchor: `${base}/api/search`,
        "service-doc": [
          {
            href: `${base}/llms.txt`,
            type: "text/markdown",
            title: "Full-Text Portfolio Search API (?q=<query>&type=<optional>)",
          },
        ],
      },
      {
        anchor: `${base}/api/profile.json`,
        "service-doc": [
          {
            href: `${base}/llms.txt`,
            type: "text/markdown",
            title: "Full LLM Markdown Dossier",
          },
        ],
      },
    ],
  };

  return new NextResponse(JSON.stringify(linkset, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/linkset+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
