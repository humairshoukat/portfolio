import { getSiteUrl, profile, type ProfileData } from "@/data/profile";

export const MCP_PROTOCOL_VERSION = "2024-11-05";

export const MCP_SERVER_INFO = {
  name: "humair-shoukat-portfolio",
  version: "1.0.0",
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
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
}

const AVAILABLE_TAGS = Array.from(
  new Set(profile.projects.flatMap((project) => project.tags))
);

const AVAILABLE_SLUGS = profile.projects.map((project) => project.slug);

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "get_profile",
    description:
      "Return Humair Shoukat's identity, headline, summary, availability, technical skills, education, achievements, and canonical links.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "list_projects",
    description:
      "List deployed AI systems and projects. Optionally filter by a category tag.",
    inputSchema: {
      type: "object",
      properties: {
        tag: {
          type: "string",
          description: `Optional category tag filter (e.g., ${AVAILABLE_TAGS.join(", ")}).`,
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_project_details",
    description:
      "Return full details, metrics, tech stack, and ASCII system architecture diagram for a specific project slug.",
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
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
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
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: MCP_PROTOCOL_VERSION,
          capabilities: {
            tools: {},
          },
          serverInfo: MCP_SERVER_INFO,
        },
      };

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

    default:
      return makeError(id, -32601, `Method not found: '${req.method}'.`);
  }
}

export function getMcpDiscoveryInfo(siteUrl: string = getSiteUrl()) {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    name: MCP_SERVER_INFO.name,
    version: MCP_SERVER_INFO.version,
    protocol: "Model Context Protocol (JSON-RPC 2.0)",
    protocolVersion: MCP_PROTOCOL_VERSION,
    transport: "HTTP POST",
    endpoint: `${base}/api/mcp`,
    readOnly: true,
    methods: ["initialize", "ping", "tools/list", "tools/call"],
    tools: MCP_TOOLS.map((tool) => ({
      name: tool.name,
      description: tool.description,
    })),
    example: `curl -X POST ${base}/api/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  };
}
