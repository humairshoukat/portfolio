import { NextResponse } from "next/server";
import { getSiteUrl, profile } from "@/data/profile";
import {
  MCP_PROMPTS,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  MCP_TOOLS,
  getMcpResources,
} from "@/lib/mcp-handler";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET() {
  const base = getSiteUrl().replace(/\/+$/, "");

  const card = {
    serverInfo: MCP_SERVER_INFO,
    protocolVersion: MCP_PROTOCOL_VERSION,
    description: `${profile.identity.name} — ${profile.identity.headline}. Read-only MCP server exposing portfolio profile, search, experience, and system architecture specifications.`,
    transport: {
      type: "streamable-http",
      endpoint: `${base}/api/mcp`,
    },
    authentication: {
      required: false,
    },
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
    tools: MCP_TOOLS,
    resources: getMcpResources(),
    prompts: MCP_PROMPTS,
    documentation: `${base}/llms.txt`,
  };

  return NextResponse.json(card, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
