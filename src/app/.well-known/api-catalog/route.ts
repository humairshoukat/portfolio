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
          {
            href: `${base}/openapi.json`,
            type: "application/openapi+json",
            title: "OpenAPI 3.1 Specification",
          },
        ],
        "service-doc": [
          {
            href: `${base}/docs`,
            type: "text/html",
            title: "API & Agent Documentation",
          },
          {
            href: `${base}/llms.txt`,
            type: "text/markdown",
            title: "Full LLM Markdown Dossier",
          },
        ],
      },
      {
        anchor: `${base}/api/ask`,
        "service-desc": [
          {
            href: `${base}/openapi.json`,
            type: "application/openapi+json",
            title: "OpenAPI 3.1 Specification",
          },
        ],
        "service-doc": [
          {
            href: `${base}/docs`,
            type: "text/html",
            title: "API & Agent Documentation",
          },
        ],
      },
      {
        anchor: `${base}/api/search`,
        "service-desc": [
          {
            href: `${base}/openapi.json`,
            type: "application/openapi+json",
            title: "OpenAPI 3.1 Specification",
          },
        ],
        "service-doc": [
          {
            href: `${base}/docs`,
            type: "text/html",
            title: "API & Agent Documentation",
          },
        ],
      },
      {
        anchor: `${base}/api/profile.json`,
        "service-desc": [
          {
            href: `${base}/openapi.json`,
            type: "application/openapi+json",
            title: "OpenAPI 3.1 Specification",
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
