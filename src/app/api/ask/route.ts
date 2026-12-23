import { NextResponse, type NextRequest } from "next/server";
import { answerPortfolioQuestion } from "@/lib/rag";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET(request: NextRequest) {
  const question =
    request.nextUrl.searchParams.get("q") ??
    request.nextUrl.searchParams.get("question") ??
    "What does he build?";

  const result = answerPortfolioQuestion(question);
  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      ...CORS_HEADERS,
    },
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body. Expected { "question": "..." }.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: 'Invalid JSON body. Expected an object { "question": "..." }.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const record = body as Record<string, unknown>;
  const raw =
    typeof record.question === "string"
      ? record.question
      : typeof record.q === "string"
        ? record.q
        : "";

  const result = answerPortfolioQuestion(raw);
  return NextResponse.json(result, { status: 200, headers: CORS_HEADERS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
