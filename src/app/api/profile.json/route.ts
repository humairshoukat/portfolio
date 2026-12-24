import { NextResponse } from "next/server";
import { getSiteUrl } from "@/data/profile";
import { formatProfileJson } from "@/lib/formatters";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET() {
  const payload = formatProfileJson(getSiteUrl());
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      Vary: "Accept",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
