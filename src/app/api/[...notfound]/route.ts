import { NextResponse, type NextRequest } from "next/server";
import { getSiteUrl } from "@/data/profile";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

function makeNotFound(request: NextRequest) {
  const base = getSiteUrl().replace(/\/+$/, "");
  const path = request.nextUrl.pathname;

  return new NextResponse(
    JSON.stringify(
      {
        type: `${base}/docs#errors`,
        title: "Endpoint Not Found",
        status: 404,
        code: "endpoint_not_found",
        detail: `No API endpoint exists at '${path}'.`,
        resolution: `Inspect available endpoints at ${base}/openapi.json, ${base}/docs, or ${base}/llms.txt.`,
        availableEndpoints: [
          "/api/profile.json",
          "/api/ask?q=<question>",
          "/api/search?q=<query>",
          "/api/projects/<slug>",
          "/api/mcp",
        ],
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

export async function GET(request: NextRequest) {
  return makeNotFound(request);
}
export async function POST(request: NextRequest) {
  return makeNotFound(request);
}
export async function PUT(request: NextRequest) {
  return makeNotFound(request);
}
export async function PATCH(request: NextRequest) {
  return makeNotFound(request);
}
export async function DELETE(request: NextRequest) {
  return makeNotFound(request);
}
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
