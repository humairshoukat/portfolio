import { NextResponse } from "next/server";
import { getSiteUrl, profile } from "@/data/profile";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET() {
  const base = getSiteUrl().replace(/\/+$/, "");
  const slugs = profile.projects.map((p) => p.slug);

  const spec = {
    openapi: "3.1.0",
    info: {
      title: `${profile.identity.name} — Agent-Native Portfolio API`,
      version: "2.0.0",
      description:
        "Public, read-only, zero-authentication API for querying Humair Shoukat's engineering profile, deployed AI systems, architecture diagrams, grounded RAG answers, and MCP server.",
      contact: {
        name: profile.identity.name,
        email: profile.identity.email,
        url: base,
      },
    },
    servers: [
      {
        url: base,
        description: "Production server",
      },
    ],
    tags: [
      {
        name: "Profile",
        description: "Structured developer profile and full Markdown dossier",
      },
      {
        name: "Query",
        description: "Grounded RAG Q&A and full-text ranked portfolio search",
      },
      {
        name: "Projects",
        description: "Individual deployed AI system specifications",
      },
      {
        name: "MCP",
        description: "Read-only Model Context Protocol JSON-RPC 2.0 server",
      },
    ],
    paths: {
      "/api/profile.json": {
        get: {
          operationId: "getProfile",
          tags: ["Profile"],
          summary: "Get complete structured developer profile",
          description:
            "Returns Humair Shoukat's complete typed portfolio profile (identity, experience, deployed projects, skills, education, achievements, and machine endpoint URLs).",
          responses: {
            "200": {
              description: "Complete structured portfolio JSON payload",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProfileResponse" },
                },
              },
            },
          },
        },
      },
      "/api/ask": {
        get: {
          operationId: "askPortfolio",
          tags: ["Query"],
          summary: "Ask a natural-language question via grounded RAG",
          description:
            "Retrieves grounded facts from Humair Shoukat's verified resume, experience, and system specs and returns a concise prose answer with source citations.",
          parameters: [
            {
              name: "q",
              in: "query",
              required: true,
              description:
                "Natural-language question (e.g., 'What does he build?', 'Where has he used FastAPI?', 'Is he available?').",
              schema: { type: "string", minLength: 1 },
            },
          ],
          responses: {
            "200": {
              description: "Grounded RAG answer with citations",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/RagAnswer" },
                },
              },
            },
          },
        },
        post: {
          operationId: "askPortfolioPost",
          tags: ["Query"],
          summary: "Ask a natural-language question via POST",
          description:
            "POST variant of the grounded RAG Q&A pipeline accepting a JSON body with a question string.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["question"],
                  properties: {
                    question: {
                      type: "string",
                      description: "Natural-language question about Humair Shoukat.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Grounded RAG answer with citations",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/RagAnswer" },
                },
              },
            },
            "400": {
              description: "Invalid JSON payload",
              content: {
                "application/problem+json": {
                  schema: { $ref: "#/components/schemas/ProblemDetails" },
                },
              },
            },
          },
        },
      },
      "/api/search": {
        get: {
          operationId: "searchPortfolio",
          tags: ["Query"],
          summary: "Full-text ranked search across portfolio data",
          description:
            "Searches projects, experience, skills, education, and achievements with relevance scoring. Supports JSON (default) or Markdown via Accept: text/markdown.",
          parameters: [
            {
              name: "q",
              in: "query",
              required: false,
              description: "Keyword or technology query (e.g., 'YOLO', 'RAG', 'FastAPI').",
              schema: { type: "string" },
            },
            {
              name: "type",
              in: "query",
              required: false,
              description: "Optional category filter.",
              schema: {
                type: "string",
                enum: [
                  "all",
                  "project",
                  "experience",
                  "skill",
                  "education",
                  "achievement",
                ],
                default: "all",
              },
            },
            {
              name: "limit",
              in: "query",
              required: false,
              description: "Maximum number of results to return (1-50).",
              schema: { type: "integer", minimum: 1, maximum: 50, default: 20 },
            },
          ],
          responses: {
            "200": {
              description: "Ranked portfolio search results",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/SearchResponse" },
                },
                "text/markdown": {
                  schema: { type: "string" },
                },
              },
            },
          },
        },
      },
      "/api/projects/{slug}": {
        get: {
          operationId: "getProjectSpec",
          tags: ["Projects"],
          summary: "Get an individual deployed system specification",
          description:
            "Returns full specification, key metrics, tech stack, case study, and ASCII architecture diagram for a project slug in Markdown (default) or JSON (?format=json).",
          parameters: [
            {
              name: "slug",
              in: "path",
              required: true,
              description: `Project slug. Available slugs: ${slugs.join(", ")}.`,
              schema: { type: "string", enum: slugs },
            },
            {
              name: "format",
              in: "query",
              required: false,
              description: "Output format override ('markdown' or 'json').",
              schema: { type: "string", enum: ["markdown", "json"] },
            },
          ],
          responses: {
            "200": {
              description: "Project specification in Markdown or JSON",
              content: {
                "text/markdown": { schema: { type: "string" } },
                "application/json": {
                  schema: { $ref: "#/components/schemas/ProjectItem" },
                },
              },
            },
            "404": {
              description: "Project slug not found",
              content: {
                "application/problem+json": {
                  schema: { $ref: "#/components/schemas/ProblemDetails" },
                },
              },
            },
          },
        },
      },
      "/api/mcp": {
        get: {
          operationId: "getMcpDiscovery",
          tags: ["MCP"],
          summary: "Get MCP server discovery metadata",
          description:
            "Returns protocol version, supported methods, tools, resources, and prompts for the read-only Model Context Protocol server.",
          responses: {
            "200": {
              description: "MCP discovery document",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
          },
        },
        post: {
          operationId: "callMcpRpc",
          tags: ["MCP"],
          summary: "Execute a read-only MCP JSON-RPC 2.0 request",
          description:
            "Streamable HTTP JSON-RPC 2.0 endpoint supporting initialize, ping, tools/list, tools/call, resources/list, resources/read, prompts/list, and prompts/get.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["jsonrpc", "method"],
                  properties: {
                    jsonrpc: { type: "string", enum: ["2.0"] },
                    id: { type: ["string", "integer", "null"] },
                    method: {
                      type: "string",
                      enum: [
                        "initialize",
                        "ping",
                        "tools/list",
                        "tools/call",
                        "resources/list",
                        "resources/read",
                        "prompts/list",
                        "prompts/get",
                      ],
                    },
                    params: { type: "object" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "JSON-RPC 2.0 response",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
            "400": {
              description: "JSON-RPC parse or validation error",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        ProblemDetails: {
          type: "object",
          required: ["title", "status", "code", "detail", "resolution"],
          properties: {
            type: { type: "string", format: "uri" },
            title: { type: "string" },
            status: { type: "integer" },
            code: { type: "string" },
            detail: { type: "string" },
            resolution: { type: "string" },
          },
        },
        RagAnswer: {
          type: "object",
          required: ["question", "answer", "source", "sourceHref", "sources", "confidence"],
          properties: {
            question: { type: "string" },
            answer: { type: "string" },
            source: { type: "string" },
            sourceHref: { type: "string" },
            sources: {
              type: "array",
              items: {
                type: "object",
                required: ["label", "href"],
                properties: {
                  label: { type: "string" },
                  href: { type: "string" },
                },
              },
            },
            confidence: { type: "string", enum: ["high", "medium", "none"] },
          },
        },
        SearchResultItem: {
          type: "object",
          required: ["type", "id", "title", "subtitle", "snippet", "url", "score"],
          properties: {
            type: { type: "string" },
            id: { type: "string" },
            title: { type: "string" },
            subtitle: { type: "string" },
            snippet: { type: "string" },
            url: { type: "string", format: "uri" },
            markdownUrl: { type: "string", format: "uri" },
            score: { type: "number" },
            matchedTerms: { type: "array", items: { type: "string" } },
          },
        },
        SearchResponse: {
          type: "object",
          required: ["query", "type", "total", "results"],
          properties: {
            query: { type: "string" },
            type: { type: "string" },
            total: { type: "integer" },
            results: {
              type: "array",
              items: { $ref: "#/components/schemas/SearchResultItem" },
            },
          },
        },
        ProjectItem: {
          type: "object",
          required: ["slug", "title", "tagline", "keyMetric", "techStack", "description", "architectureDiagram"],
          properties: {
            slug: { type: "string" },
            title: { type: "string" },
            context: { type: "string" },
            tagline: { type: "string" },
            keyMetric: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            techStack: { type: "array", items: { type: "string" } },
            liveUrl: { type: "string", format: "uri" },
            specUrl: { type: "string", format: "uri" },
            markdownUrl: { type: "string", format: "uri" },
            description: { type: "string" },
            architectureDiagram: { type: "string" },
          },
        },
        ProfileResponse: {
          type: "object",
          required: ["identity", "experience", "projects", "skills", "education", "achievements", "meta"],
          properties: {
            identity: { type: "object" },
            experience: { type: "array", items: { type: "object" } },
            projects: {
              type: "array",
              items: { $ref: "#/components/schemas/ProjectItem" },
            },
            skills: { type: "array", items: { type: "object" } },
            education: { type: "object" },
            achievements: { type: "array", items: { type: "object" } },
            meta: { type: "object" },
          },
        },
      },
    },
  };

  return new NextResponse(JSON.stringify(spec, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/openapi+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      ...CORS_HEADERS,
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
