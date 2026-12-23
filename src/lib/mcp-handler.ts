import { getSiteUrl, profile, type ProfileData } from "@/data/profile";
import {
  formatLlmsFull,
  formatLlmsTxt,
  formatProfileJson,
  formatProjectMarkdown,
} from "@/lib/formatters";
import { searchPortfolio, type SearchResultType } from "@/lib/search";

export const MCP_PROTOCOL_VERSION = "2025-03-26";
export const SUPPORTED_PROTOCOL_VERSIONS = ["2025-03-26", "2024-11-05"] as const;

export const MCP_SERVER_INFO = {
  name: "humair-shoukat-portfolio",
  version: "2.0.0",
} as const;

export interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcSuccessResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result: unknown;
}

export interface JsonRpcErrorResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  error: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export type JsonRpcResponse = JsonRpcSuccessResponse | JsonRpcErrorResponse;

export interface McpToolDefinition {
  name: string;
  description: string;
  annotations?: {
    readOnlyHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
}

export interface McpResourceDefinition {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface McpPromptDefinition {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required?: boolean;
  }>;
}

const AVAILABLE_TAGS = Array.from(
  new Set(profile.projects.flatMap((project) => project.tags))
);

const AVAILABLE_SLUGS = profile.projects.map((project) => project.slug);

const VALID_SEARCH_TYPES = new Set([
  "all",
  "project",
  "experience",
  "skill",
  "education",
  "achievement",
]);

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "get_profile",
    description:
      "Return Humair Shoukat's identity, headline, summary, availability, technical skills, education, achievements, and canonical links.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "search_portfolio",
    description:
      "Search across Humair Shoukat's projects, work experience, technical skills, education, and achievements by keyword or topic (e.g. 'YOLO', 'RAG', 'FastAPI', 'healthcare', 'Upwork').",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Search query string (technology, project name, domain, metric, or keyword).",
        },
        type: {
          type: "string",
          enum: ["all", "project", "experience", "skill", "education", "achievement"],
          description: "Optional result category filter. Defaults to 'all'.",
        },
        limit: {
          type: "integer",
          description: "Maximum number of results to return (1-25, default 10).",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "list_projects",
    description:
      "List deployed AI systems and projects. Optionally filter by a category tag or technology.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        tag: {
          type: "string",
          description: `Optional category tag or tech filter (e.g., ${AVAILABLE_TAGS.join(", ")}).`,
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_project_details",
    description:
      "Return full details, metrics, tech stack, URLs, and ASCII system architecture diagram for a specific project slug.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: `Project slug. Available slugs: ${AVAILABLE_SLUGS.join(", ")}.`,
        },
      },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "get_experience",
    description:
      "Return Humair Shoukat's chronological work history with roles, dates, locations, and quantified impact highlights.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "get_contact",
    description:
      "Return email, phone, location, availability, resume PDF link, and social profiles.",
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

export function getMcpResources(data: ProfileData = profile): McpResourceDefinition[] {
  return [
    {
      uri: "portfolio://llms.txt",
      name: "Portfolio Index (llms.txt)",
      description: "Concise llmstxt.org navigation map of the portfolio.",
      mimeType: "text/plain",
    },
    {
      uri: "portfolio://llms-full.txt",
      name: "Full Markdown Dossier (llms-full.txt)",
      description:
        "Complete Markdown dossier including bio, experience, all projects, architecture diagrams, skills, and education.",
      mimeType: "text/markdown",
    },
    {
      uri: "portfolio://profile.json",
      name: "Structured JSON Profile",
      description: "Complete typed JSON payload of Humair Shoukat's portfolio.",
      mimeType: "application/json",
    },
    ...data.projects.map((project) => ({
      uri: `portfolio://projects/${project.slug}`,
      name: `${project.title} — System Spec`,
      description: `${project.keyMetric}. ${project.tagline}`,
      mimeType: "text/markdown",
    })),
  ];
}

export const MCP_PROMPTS: McpPromptDefinition[] = [
  {
    name: "summarize_candidate",
    description:
      "Generate a concise technical executive summary of Humair Shoukat's background, deployed AI systems, and quantified impact.",
    arguments: [
      {
        name: "audience",
        description:
          "Target reader (e.g., 'engineering-manager', 'recruiter', 'cto', 'founder').",
        required: false,
      },
    ],
  },
  {
    name: "evaluate_role_fit",
    description:
      "Evaluate Humair Shoukat's fit for a given role or job description using only verified evidence from his portfolio.",
    arguments: [
      {
        name: "role",
        description:
          "Target role title or requirements (e.g., 'Senior Applied AI Engineer — Python, RAG, Agents').",
        required: true,
      },
    ],
  },
];

function makeError(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown
): JsonRpcErrorResponse {
  return {
    jsonrpc: "2.0",
    id,
    error: data !== undefined ? { code, message, data } : { code, message },
  };
}

function makeTextResult(payload: unknown, isError = false) {
  return {
    content: [
      {
        type: "text",
        text:
          typeof payload === "string"
            ? payload
            : JSON.stringify(payload, null, 2),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

function normalizeTag(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function executeTool(
  name: string,
  args: Record<string, unknown>,
  siteUrl: string,
  data: ProfileData
): { result?: unknown; error?: { code: number; message: string } } {
  const base = siteUrl.replace(/\/+$/, "");

  switch (name) {
    case "get_profile": {
      return {
        result: makeTextResult({
          identity: {
            ...data.identity,
            siteUrl: base,
            resumeUrl: `${base}${data.identity.resumePath}`,
          },
          skills: data.skills,
          education: data.education,
          achievements: data.achievements,
        }),
      };
    }

    case "search_portfolio": {
      const rawQuery = args.query;
      if (typeof rawQuery !== "string" || !rawQuery.trim()) {
        return {
          error: {
            code: -32602,
            message: "Invalid params: 'query' must be a non-empty string.",
          },
        };
      }

      const rawType = args.type ?? "all";
      if (typeof rawType !== "string" || !VALID_SEARCH_TYPES.has(rawType)) {
        return {
          error: {
            code: -32602,
            message:
              "Invalid params: 'type' must be one of all, project, experience, skill, education, achievement.",
          },
        };
      }

      const rawLimit = args.limit;
      const limit =
        typeof rawLimit === "number" && Number.isFinite(rawLimit)
          ? Math.max(1, Math.min(25, Math.floor(rawLimit)))
          : 10;

      const results = searchPortfolio(rawQuery, {
        type: rawType as SearchResultType | "all",
        limit,
        siteUrl: base,
        data,
      });

      return { result: makeTextResult(results) };
    }

    case "list_projects": {
      const rawTag = args.tag;
      if (rawTag !== undefined && typeof rawTag !== "string") {
        return {
          error: {
            code: -32602,
            message: "Invalid params: 'tag' must be a string when provided.",
          },
        };
      }

      const filterTag = rawTag ? normalizeTag(rawTag) : "";
      const filtered = filterTag
        ? data.projects.filter(
            (project) =>
              project.tags.some((t) => normalizeTag(t).includes(filterTag)) ||
              project.techStack.some((t) =>
                normalizeTag(t).includes(filterTag)
              )
          )
        : data.projects;

      return {
        result: makeTextResult({
          count: filtered.length,
          filter: filterTag || null,
          availableTags: AVAILABLE_TAGS,
          projects: filtered.map((project) => ({
            slug: project.slug,
            title: project.title,
            context: project.context,
            tagline: project.tagline,
            keyMetric: project.keyMetric,
            tags: project.tags,
            techStack: project.techStack,
            isPrivate: project.isPrivate,
            access: project.isPrivate
              ? "Private / Production"
              : "Live / Production",
            specUrl: `${base}/projects/${project.slug}`,
            markdownUrl: `${base}/projects/${project.slug}.md`,
            ...(project.liveUrl ? { liveUrl: project.liveUrl } : {}),
            ...(project.repoUrl ? { repoUrl: project.repoUrl } : {}),
          })),
        }),
      };
    }

    case "get_project_details": {
      const rawSlug = args.slug;
      if (typeof rawSlug !== "string" || !rawSlug.trim()) {
        return {
          error: {
            code: -32602,
            message: `Invalid params: 'slug' is required. Available slugs: ${AVAILABLE_SLUGS.join(", ")}.`,
          },
        };
      }

      const normalizedSlug = rawSlug.trim().toLowerCase();
      const project = data.projects.find(
        (item) => item.slug.toLowerCase() === normalizedSlug
      );

      if (!project) {
        return {
          result: makeTextResult(
            {
              error: `Project '${rawSlug}' not found.`,
              availableSlugs: AVAILABLE_SLUGS,
            },
            true
          ),
        };
      }

      return {
        result: makeTextResult({
          ...project,
          specUrl: `${base}/projects/${project.slug}`,
          markdownUrl: `${base}/projects/${project.slug}.md`,
          access: project.isPrivate
            ? "Private / Production"
            : "Live / Production",
        }),
      };
    }

    case "get_experience": {
      return {
        result: makeTextResult({
          count: data.experience.length,
          experience: data.experience,
        }),
      };
    }

    case "get_contact": {
      return {
        result: makeTextResult({
          name: data.identity.name,
          headline: data.identity.headline,
          email: data.identity.email,
          phone: data.identity.phone,
          location: data.identity.location,
          availability: data.identity.availability,
          links: data.identity.links,
          resumeUrl: `${base}${data.identity.resumePath}`,
          siteUrl: base,
        }),
      };
    }

    default:
      return {
        error: {
          code: -32602,
          message: `Unknown tool: '${name}'. Available tools: ${MCP_TOOLS.map((t) => t.name).join(", ")}.`,
        },
      };
  }
}

function readResource(
  uri: string,
  siteUrl: string,
  data: ProfileData
): { result?: unknown; error?: { code: number; message: string } } {
  if (uri === "portfolio://llms.txt") {
    return {
      result: {
        contents: [
          {
            uri,
            mimeType: "text/plain",
            text: formatLlmsTxt(siteUrl, data),
          },
        ],
      },
    };
  }

  if (uri === "portfolio://llms-full.txt") {
    return {
      result: {
        contents: [
          {
            uri,
            mimeType: "text/markdown",
            text: formatLlmsFull(siteUrl, data),
          },
        ],
      },
    };
  }

  if (uri === "portfolio://profile.json") {
    return {
      result: {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(formatProfileJson(siteUrl, data), null, 2),
          },
        ],
      },
    };
  }

  if (uri.startsWith("portfolio://projects/")) {
    const slug = uri.slice("portfolio://projects/".length).trim().toLowerCase();
    const project = data.projects.find((p) => p.slug.toLowerCase() === slug);
    if (!project) {
      return {
        error: {
          code: -32002,
          message: `Resource not found: '${uri}'. Available project slugs: ${AVAILABLE_SLUGS.join(", ")}.`,
        },
      };
    }
    return {
      result: {
        contents: [
          {
            uri,
            mimeType: "text/markdown",
            text: formatProjectMarkdown(project, siteUrl, data),
          },
        ],
      },
    };
  }

  return {
    error: {
      code: -32002,
      message: `Resource not found: '${uri}'.`,
    },
  };
}

function getPrompt(
  name: string,
  args: Record<string, unknown>,
  siteUrl: string,
  data: ProfileData
): { result?: unknown; error?: { code: number; message: string } } {
  const dossier = formatLlmsFull(siteUrl, data);

  if (name === "summarize_candidate") {
    const audience =
      typeof args.audience === "string" && args.audience.trim()
        ? args.audience.trim()
        : "hiring team";
    return {
      result: {
        description: `Executive technical summary of ${data.identity.name} tailored for ${audience}.`,
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Summarize ${data.identity.name}'s profile for a ${audience}. Highlight concrete metrics, deployed AI systems, tech stack, and availability using only the verified dossier below:\n\n${dossier}`,
            },
          },
        ],
      },
    };
  }

  if (name === "evaluate_role_fit") {
    const role = typeof args.role === "string" ? args.role.trim() : "";
    if (!role) {
      return {
        error: {
          code: -32602,
          message: "Invalid params: 'role' argument is required for evaluate_role_fit.",
        },
      };
    }
    return {
      result: {
        description: `Role-fit evaluation for '${role}' based on ${data.identity.name}'s portfolio.`,
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Evaluate ${data.identity.name}'s fit for the following role/requirements: "${role}". Cite matching projects, architecture experience, and quantified outcomes strictly from this verified dossier (note any gaps honestly):\n\n${dossier}`,
            },
          },
        ],
      },
    };
  }

  return {
    error: {
      code: -32602,
      message: `Unknown prompt: '${name}'. Available prompts: ${MCP_PROMPTS.map((p) => p.name).join(", ")}.`,
    },
  };
}

/**
 * Handles a single read-only MCP JSON-RPC 2.0 request.
 * Returns null for JSON-RPC notifications (no id).
 */
export function handleMcpRequest(
  payload: unknown,
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): JsonRpcResponse | null {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return makeError(null, -32600, "Invalid Request: expected JSON-RPC object.");
  }

  const req = payload as JsonRpcRequest;
  const hasId = Object.prototype.hasOwnProperty.call(req, "id");
  const id = hasId ? (req.id ?? null) : null;

  if (req.jsonrpc !== "2.0" || typeof req.method !== "string") {
    return makeError(
      id,
      -32600,
      "Invalid Request: 'jsonrpc' must be '2.0' and 'method' must be a string."
    );
  }

  // Handle JSON-RPC notifications (e.g., notifications/initialized)
  if (!hasId || req.method.startsWith("notifications/")) {
    return null;
  }

  switch (req.method) {
    case "initialize": {
      const requestedVersion =
        req.params && typeof req.params.protocolVersion === "string"
          ? req.params.protocolVersion
          : MCP_PROTOCOL_VERSION;
      const negotiatedVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(
        requestedVersion as (typeof SUPPORTED_PROTOCOL_VERSIONS)[number]
      )
        ? requestedVersion
        : MCP_PROTOCOL_VERSION;

      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: negotiatedVersion,
          capabilities: {
            tools: {},
            resources: {},
            prompts: {},
          },
          serverInfo: MCP_SERVER_INFO,
          instructions:
            "Read-only MCP server for Humair Shoukat's developer portfolio. Use search_portfolio to query by skill/domain, list_projects and get_project_details for system specs and architecture diagrams, or read portfolio://llms-full.txt for full context.",
        },
      };
    }

    case "ping":
      return {
        jsonrpc: "2.0",
        id,
        result: {},
      };

    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: MCP_TOOLS,
        },
      };

    case "tools/call": {
      const params = req.params;
      if (!params || typeof params !== "object" || Array.isArray(params)) {
        return makeError(id, -32602, "Invalid params: expected params object.");
      }

      const toolName = params.name;
      if (typeof toolName !== "string" || !toolName.trim()) {
        return makeError(
          id,
          -32602,
          "Invalid params: 'name' must be a non-empty string."
        );
      }

      const rawArgs = params.arguments ?? {};
      if (
        typeof rawArgs !== "object" ||
        rawArgs === null ||
        Array.isArray(rawArgs)
      ) {
        return makeError(
          id,
          -32602,
          "Invalid params: 'arguments' must be an object."
        );
      }

      const execution = executeTool(
        toolName.trim(),
        rawArgs as Record<string, unknown>,
        siteUrl,
        data
      );

      if (execution.error) {
        return makeError(id, execution.error.code, execution.error.message);
      }

      return {
        jsonrpc: "2.0",
        id,
        result: execution.result,
      };
    }

    case "resources/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          resources: getMcpResources(data),
        },
      };

    case "resources/read": {
      const params = req.params;
      const uri =
        params && typeof params === "object" && !Array.isArray(params)
          ? params.uri
          : undefined;
      if (typeof uri !== "string" || !uri.trim()) {
        return makeError(
          id,
          -32602,
          "Invalid params: 'uri' must be a non-empty string."
        );
      }
      const res = readResource(uri.trim(), siteUrl, data);
      if (res.error) {
        return makeError(id, res.error.code, res.error.message);
      }
      return {
        jsonrpc: "2.0",
        id,
        result: res.result,
      };
    }

    case "prompts/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          prompts: MCP_PROMPTS,
        },
      };

    case "prompts/get": {
      const params = req.params;
      if (!params || typeof params !== "object" || Array.isArray(params)) {
        return makeError(id, -32602, "Invalid params: expected params object.");
      }
      const promptName = params.name;
      if (typeof promptName !== "string" || !promptName.trim()) {
        return makeError(
          id,
          -32602,
          "Invalid params: 'name' must be a non-empty string."
        );
      }
      const promptArgs =
        params.arguments &&
        typeof params.arguments === "object" &&
        !Array.isArray(params.arguments)
          ? (params.arguments as Record<string, unknown>)
          : {};
      const res = getPrompt(promptName.trim(), promptArgs, siteUrl, data);
      if (res.error) {
        return makeError(id, res.error.code, res.error.message);
      }
      return {
        jsonrpc: "2.0",
        id,
        result: res.result,
      };
    }

    default:
      return makeError(id, -32601, `Method not found: '${req.method}'.`);
  }
}

export function getMcpDiscoveryInfo(siteUrl: string = getSiteUrl()) {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    name: MCP_SERVER_INFO.name,
    version: MCP_SERVER_INFO.version,
    description:
      "Read-only Model Context Protocol server for Humair Shoukat's developer portfolio.",
    protocol: "Model Context Protocol (JSON-RPC 2.0)",
    protocolVersion: MCP_PROTOCOL_VERSION,
    supportedProtocolVersions: SUPPORTED_PROTOCOL_VERSIONS,
    transport: "streamable-http",
    endpoint: `${base}/api/mcp`,
    serverCard: `${base}/.well-known/mcp/server-card.json`,
    readOnly: true,
    authentication: { required: false },
    methods: [
      "initialize",
      "ping",
      "tools/list",
      "tools/call",
      "resources/list",
      "resources/read",
      "prompts/list",
      "prompts/get",
    ],
    tools: MCP_TOOLS.map((tool) => ({
      name: tool.name,
      description: tool.description,
    })),
    resources: getMcpResources().map((r) => ({
      uri: r.uri,
      name: r.name,
      mimeType: r.mimeType,
    })),
    prompts: MCP_PROMPTS.map((p) => ({
      name: p.name,
      description: p.description,
    })),
    exampleRequest: {
      method: "POST",
      url: `${base}/api/mcp`,
      headers: { "Content-Type": "application/json" },
      body: {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "search_portfolio", arguments: { query: "YOLO" } },
      },
    },
  };
}
