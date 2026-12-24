import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileCode2 } from "lucide-react";
import { getSiteUrl, profile } from "@/data/profile";
import { ScrollProgress } from "@/components/ScrollProgress";
import { CopyButton } from "@/components/CopyButton";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: `API & Agent Docs — ${profile.identity.name}`,
  description:
    "Public, read-only API, OpenAPI 3.1 schema, llms.txt Markdown dossier, and Model Context Protocol (MCP) documentation for Humair Shoukat's developer portfolio.",
  alternates: {
    canonical: `${siteUrl}/docs`,
    types: {
      "text/markdown": `${siteUrl}/llms.txt`,
      "application/openapi+json": `${siteUrl}/openapi.json`,
    },
  },
};

export default function DocsPage() {
  const base = getSiteUrl().replace(/\/+$/, "");

  const endpoints = [
    {
      method: "GET",
      path: "/llms.txt",
      contentType: "text/markdown",
      summary:
        "Complete Markdown dossier with experience, deployed systems, ASCII architecture diagrams, skills, education, and agent guidance.",
    },
    {
      method: "GET",
      path: "/openapi.json",
      contentType: "application/openapi+json",
      summary:
        "Typed OpenAPI 3.1 specification with operationIds, parameters, and response schemas for automatic LLM function calling.",
    },
    {
      method: "GET / POST",
      path: "/api/ask?q=<question>",
      contentType: "application/json",
      summary:
        "Grounded RAG Q&A pipeline returning natural prose answers with clickable source citations from verified resume and project chunks.",
    },
    {
      method: "GET",
      path: "/api/search?q=<query>&type=<optional>",
      contentType: "application/json | text/markdown",
      summary:
        "Full-text ranked search across projects, experience, skills, education, and achievements. Honors Accept: text/markdown.",
    },
    {
      method: "GET",
      path: "/api/profile.json",
      contentType: "application/json",
      summary:
        "Complete structured JSON payload generated directly from the single typed source of truth.",
    },
    {
      method: "GET",
      path: "/projects/{slug}.md",
      contentType: "text/markdown",
      summary:
        "Individual deployed system specification in clean Markdown (or ?format=json via /api/projects/{slug}).",
    },
    {
      method: "GET / POST",
      path: "/api/mcp",
      contentType: "application/json",
      summary:
        "Read-only Streamable HTTP Model Context Protocol (JSON-RPC 2.0) server exposing 6 tools, portfolio resources, and hiring prompts.",
    },
  ];

  const mcpSample = JSON.stringify(
    {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "get_project_details", arguments: { slug: "orion-ai" } },
    },
    null,
    2
  );

  const errorSample = JSON.stringify(
    {
      type: `${base}/docs#errors`,
      title: "Endpoint Not Found",
      status: 404,
      code: "endpoint_not_found",
      detail: "No API endpoint exists at '/api/unknown'.",
      resolution: `Inspect available endpoints at ${base}/openapi.json, ${base}/docs, or ${base}/llms.txt.`,
    },
    null,
    2
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <ScrollProgress />

      {/* Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="container-x flex h-full items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs sm:text-[13px]">
            <Link
              href="/"
              className="group inline-flex shrink-0 items-center gap-2 font-medium text-[#ededed] transition-colors hover:text-[#34d399]"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-[#27272A] bg-[#09090B] transition-colors group-hover:border-[#34d399]/60"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="20"
                  height="20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 11L15 16L9 21"
                    stroke="#10B981"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="17"
                    y1="21"
                    x2="23"
                    y2="21"
                    stroke="#FAFAFA"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="hidden sm:inline">{profile.identity.name}</span>
            </Link>
            <span className="text-white/20">/</span>
            <span className="truncate text-[#34d399]">docs</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/openapi.json"
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-[#121212] px-3 font-mono text-xs text-[#8f8f8f] transition-colors hover:border-white/[0.28] hover:text-[#34d399]"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#34d399]" />
              <span>openapi.json</span>
            </a>
            <a
              href="/llms.txt"
              className="inline-flex h-9 items-center rounded-[10px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
            >
              llms.txt
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        <section className="pt-[clamp(48px,7vw,96px)] pb-14">
          <div className="container-x">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8f8f8f] transition-colors hover:text-[#ededed]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to portfolio</span>
            </Link>

            <h1 className="h-display mt-5 text-[#ededed]">
              {profile.identity.name} API &amp; Agent Docs
            </h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[#8f8f8f]">
              Every human page, Markdown dossier, grounded RAG response, JSON
              schema, and MCP tool on this site is public, read-only, requires
              zero authentication, and renders from one typed source of truth.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="/openapi.json" className="btn-primary">
                <span>OpenAPI 3.1 Spec</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href="/llms.txt" className="btn-ghost">
                <span>Read llms.txt</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="/api/mcp"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <span>MCP Discovery</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* (01) AUTH & NEGOTIATION */}
        <section className="sec" aria-labelledby="auth-heading">
          <div className="container-x sec-grid">
            <h2 id="auth-heading" className="font-mono text-xs text-[#8f8f8f]">
              (01) access
            </h2>
            <div className="min-w-0 space-y-4 text-[15px] leading-relaxed text-[#8f8f8f]">
              <p>
                <strong className="font-medium text-[#ededed]">
                  Authentication:
                </strong>{" "}
                None required. All endpoints are read-only, public, and CORS
                enabled (<code className="font-mono text-xs text-[#ededed]">Access-Control-Allow-Origin: *</code>).
              </p>
              <p>
                <strong className="font-medium text-[#ededed]">
                  Content Negotiation:
                </strong>{" "}
                Send{" "}
                <code className="font-mono text-xs text-[#34d399]">
                  Accept: text/markdown
                </code>{" "}
                to <code className="font-mono text-xs text-[#ededed]">/</code>{" "}
                or{" "}
                <code className="font-mono text-xs text-[#ededed]">
                  /projects/&#123;slug&#125;
                </code>{" "}
                for token-light Markdown with{" "}
                <code className="font-mono text-xs text-[#ededed]">
                  x-markdown-tokens
                </code>{" "}
                and <code className="font-mono text-xs text-[#ededed]">Vary: Accept</code>.
                Send{" "}
                <code className="font-mono text-xs text-[#34d399]">
                  Accept: application/json
                </code>{" "}
                for structured JSON.
              </p>
            </div>
          </div>
        </section>

        {/* (02) ENDPOINTS */}
        <section className="sec" aria-labelledby="endpoints-heading">
          <div className="container-x sec-grid">
            <h2
              id="endpoints-heading"
              className="font-mono text-xs text-[#8f8f8f]"
            >
              (02) endpoints
            </h2>
            <div className="min-w-0 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {endpoints.map((ep) => (
                <div key={ep.path} className="py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#34d399]/15 px-2 py-0.5 text-[#34d399]">
                        {ep.method}
                      </span>
                      <span className="font-medium text-[#ededed]">
                        {ep.path}
                      </span>
                    </div>
                    <span className="text-[#8f8f8f]">{ep.contentType}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#8f8f8f]">
                    {ep.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* (03) MCP SERVER */}
        <section id="mcp" className="sec" aria-labelledby="mcp-heading">
          <div className="container-x sec-grid">
            <h2 id="mcp-heading" className="font-mono text-xs text-[#8f8f8f]">
              (03) mcp server
            </h2>
            <div className="min-w-0 space-y-4">
              <p className="text-sm leading-relaxed text-[#8f8f8f]">
                Connect any MCP host to{" "}
                <code className="font-mono text-xs text-[#ededed]">
                  {base}/api/mcp
                </code>{" "}
                (Streamable HTTP, JSON-RPC 2.0) or inspect{" "}
                <a
                  href="/.well-known/mcp/server-card.json"
                  className="font-mono text-xs text-[#34d399] hover:underline"
                >
                  /.well-known/mcp/server-card.json
                </a>
                .
              </p>
              <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono text-xs text-[#8f8f8f]">
                  <span>POST /api/mcp</span>
                  <CopyButton text={mcpSample} label="Copy JSON-RPC" />
                </div>
                <div className="overflow-x-auto p-4">
                  <pre className="font-mono text-xs leading-6 text-[#ededed]">
                    <code>{mcpSample}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* (04) ERRORS */}
        <section id="errors" className="sec" aria-labelledby="errors-heading">
          <div className="container-x sec-grid">
            <h2 id="errors-heading" className="font-mono text-xs text-[#8f8f8f]">
              (04) errors
            </h2>
            <div className="min-w-0 space-y-4">
              <p className="text-sm leading-relaxed text-[#8f8f8f]">
                API errors return RFC 9457{" "}
                <code className="font-mono text-xs text-[#ededed]">
                  application/problem+json
                </code>{" "}
                with a stable <code className="font-mono text-xs text-[#ededed]">code</code>{" "}
                and <code className="font-mono text-xs text-[#ededed]">resolution</code>{" "}
                hint. Missing web routes return Markdown 404s when{" "}
                <code className="font-mono text-xs text-[#34d399]">
                  Accept: text/markdown
                </code>{" "}
                is sent.
              </p>
              <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
                <div className="border-b border-white/[0.08] px-4 py-2.5 font-mono text-xs text-[#8f8f8f]">
                  404 · application/problem+json
                </div>
                <div className="overflow-x-auto p-4">
                  <pre className="font-mono text-xs leading-6 text-[#ededed]">
                    <code>{errorSample}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
