import { NextResponse, type NextRequest } from "next/server";

const CLI_USER_AGENT_PATTERN = /curl|wget|httpie|fetch/i;

export function middleware(request: NextRequest) {
  const accept = (request.headers.get("accept") ?? "").toLowerCase();
  const userAgent = request.headers.get("user-agent") ?? "";

  // Explicit Markdown / plain-text negotiation takes precedence over CLI User-Agent
  // so `curl -H "Accept: text/markdown" <url>` returns clean Markdown.
  const wantsMarkdown =
    accept.includes("text/markdown") ||
    (accept.includes("text/plain") && !accept.includes("text/html"));

  if (wantsMarkdown) {
    const url = request.nextUrl.clone();
    url.pathname = "/llms-full.txt";
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "Accept, User-Agent");
    return response;
  }

  if (CLI_USER_AGENT_PATTERN.test(userAgent)) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/cli";
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "Accept, User-Agent");
    return response;
  }

  const response = NextResponse.next();
  response.headers.set("Vary", "Accept, User-Agent");
  return response;
}

export const config = {
  matcher: ["/"],
};
