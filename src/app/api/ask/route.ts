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
    return new NextResponse(
      JSON.stringify(
        {
          title: "Invalid JSON Payload",
          status: 400,
          code: "invalid_json",
          detail: 'Could not parse JSON request body. Expected { "question": "..." }.',
          resolution:
            'Send a valid JSON object with Content-Type: application/json and a non-empty "question" string.',
        },
        null,
        2
      ),
      {
        status: 400,
        headers: {
          "Content-Type": "application/problem+json; charset=utf-8",
          ...CORS_HEADERS,
        },
      }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return new NextResponse(
      JSON.stringify(
        {
          title: "Invalid Request Body",
          status: 400,
          code: "invalid_request_body",
          detail: 'Expected a JSON object containing a "question" string.',
          resolution: 'Send { "question": "What does he build?" }.',
        },
        null,
        2
      ),
      {
        status: 400,
        headers: {
          "Content-Type": "application/problem+json; charset=utf-8",
          ...CORS_HEADERS,
        },
      }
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
