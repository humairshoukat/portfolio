import { NextResponse } from "next/server";
import { getSiteUrl } from "@/data/profile";
import { getMcpDiscoveryInfo, handleMcpRequest } from "@/lib/mcp-handler";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET() {
  return NextResponse.json(getMcpDiscoveryInfo(getSiteUrl()), {
    status: 200,
    headers: CORS_HEADERS,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: "Parse error: invalid JSON payload.",
        },
      },
      {
        status: 400,
        headers: CORS_HEADERS,
      }
    );
  }

  const siteUrl = getSiteUrl();

  if (Array.isArray(body)) {
    if (body.length === 0) {
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: "Invalid Request: empty JSON-RPC batch.",
          },
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const responses = body
      .map((item) => handleMcpRequest(item, siteUrl))
      .filter((item) => item !== null);

    if (responses.length === 0) {
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
    }

    return NextResponse.json(responses, {
      status: 200,
      headers: CORS_HEADERS,
    });
  }

  const response = handleMcpRequest(body, siteUrl);
  if (response === null) {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  return NextResponse.json(response, {
    status: 200,
    headers: CORS_HEADERS,
  });
}
