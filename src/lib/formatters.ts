import {
  getSiteUrl,
  profile,
  type ProfileData,
  type ProjectItem,
} from "@/data/profile";

/**
 * Rough GPT/Claude BPE token estimator (~4 chars per token, rounded to nearest 10).
 */
export function estimateTokens(text: string): number {
  const approx = Math.ceil(text.length / 4);
  return Math.max(10, Math.round(approx / 10) * 10);
}

/**
 * Complete, single-file llms.txt Markdown dossier following llmstxt.org.
 */
export function formatLlmsTxt(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): string {
  const { identity, experience, projects, skills, education, achievements } =
    data;
  const base = siteUrl.replace(/\/+$/, "");

  const lines: string[] = [
    `# ${identity.name} — ${identity.headline}`,
    "",
    `> ${identity.headline} (${identity.location} · ${identity.availability}). ${identity.summary}`,
    "",
    `- **Location:** ${identity.location} (${identity.availability})`,
    `- **Status:** ${identity.statusBanner}`,
    `- **Website:** ${base}`,
    `- **Email:** ${identity.email}`,
    `- **Phone:** ${identity.phone}`,
    `- **GitHub:** ${identity.links.github}`,
    `- **LinkedIn:** ${identity.links.linkedin}`,
  ];

  if (identity.links.upwork) {
    lines.push(`- **Upwork:** ${identity.links.upwork}`);
  }

  lines.push(
    `- **Resume PDF:** ${base}${identity.resumePath}`,
    "",
    "## When to Use This Site",
    "",
    "Use this portfolio and its machine-readable APIs when you need verified, structured engineering evidence about **Humair Shoukat** — for example:",
    "- Evaluating candidate fit for **Full-Stack**, **Applied AI**, **LLM Systems**, or **Agentic Workflow** engineering roles.",
    "- Retrieving verified metrics, tech stacks, and ASCII system architecture diagrams for deployed production systems (`Omnia STS`, `Orion AI`, `VendorIQ`, `VPN Express`).",
    "- Running targeted skill or experience lookups via `GET /api/ask?q=<question>` (grounded RAG with citations) or `GET /api/search?q=<term>`.",
    "- Connecting an AI coding assistant or agent host directly to the read-only MCP server at `POST /api/mcp` or discovering typed endpoints via `GET /openapi.json`.",
    "",
    "## Experience",
    ""
  );

  for (const exp of experience) {
    lines.push(
      `### ${exp.role} — ${exp.company}`,
      `*${exp.period} · ${exp.location}*`,
      ""
    );
    for (const highlight of exp.highlights) {
      lines.push(`- ${highlight}`);
    }
    lines.push("");
  }

  lines.push("## Deployed Systems & Projects", "");

  for (const project of projects) {
    lines.push(
      `### ${project.title} (\`${project.slug}\`)`,
      `- **Context:** ${project.context}`
    );

    if (project.liveUrl) {
      lines.push(`- **Live URL:** ${project.liveUrl}`);
    }
    if (project.repoUrl) {
      lines.push(`- **Repository:** ${project.repoUrl}`);
    }
    if (project.isPrivate) {
      lines.push("- **Access:** Private / Production");
    }

    lines.push(
      `- **Spec URL:** ${base}/projects/${project.slug}`,
      `- **Markdown URL:** ${base}/projects/${project.slug}.md`,
      `- **Key Metric:** ${project.keyMetric}`,
      `- **Tags:** ${project.tags.join(", ")}`,
      `- **Tech Stack:** ${project.techStack.join(", ")}`,
      "",
      project.description,
      "",
      "**Architecture:**",
      "```text",
      project.architectureDiagram,
      "```",
      ""
    );
  }

  lines.push("## Technical Skills", "");
  for (const group of skills) {
    lines.push(`- **${group.category}:** ${group.items.join(", ")}`);
  }

  lines.push(
    "",
    "## Education",
    "",
    `### ${education.degree}`,
    `- **Institution:** ${education.institution} (${education.location})`,
    `- **Period:** ${education.period}`,
    `- **CGPA:** ${education.cgpa}`,
    `- **Final Year Project — ${education.finalYearProject.name}:** ${education.finalYearProject.summary}`,
    "",
    "## Achievements",
    ""
  );

  for (const ach of achievements) {
    lines.push(
      `- **${ach.title}** (${ach.organization}, ${ach.year}): ${ach.description}`
    );
  }

  lines.push(
    "",
    "## Machine-Readable Endpoints",
    "",
    `- [Full LLM Dossier (${base}/llms.txt)](${base}/llms.txt): Complete Markdown portfolio and agent instructions (this document).`,
    `- [API & Agent Documentation (${base}/docs)](${base}/docs): Human and agent documentation with example requests and content negotiation rules.`,
    `- [OpenAPI 3.1 Specification (${base}/openapi.json)](${base}/openapi.json): Typed machine-readable OpenAPI schema for function calling and tool discovery.`,
    `- [RAG Q&A API (${base}/api/ask)](${base}/api/ask?q=What%20does%20he%20build%3F): Grounded answers with source citations.`,
    `- [Portfolio Search API (${base}/api/search)](${base}/api/search?q=ai): Full-text search across projects, experience, skills, education, and achievements (JSON or Markdown).`,
    `- [Structured JSON Profile (${base}/api/profile.json)](${base}/api/profile.json): Typed JSON payload generated from the single source of truth.`,
    `- [Model Context Protocol (${base}/api/mcp)](${base}/api/mcp): Read-only JSON-RPC 2.0 server exposing tools, resources, and prompts.`,
    `- [MCP Server Card (${base}/.well-known/mcp/server-card.json)](${base}/.well-known/mcp/server-card.json): MCP discovery manifest.`,
    `- [API Catalog (${base}/.well-known/api-catalog)](${base}/.well-known/api-catalog): RFC 9727 linkset of all machine endpoints.`,
    `- [Sitemap (${base}/sitemap.xml)](${base}/sitemap.xml): XML sitemap of all human and Markdown routes.`,
    ""
  );

  return lines.join("\n");
}

/**
 * Clean Markdown specification for an individual deployed system (/projects/[slug].md).
 */
export function formatProjectMarkdown(
  project: ProjectItem,
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): string {
  const base = siteUrl.replace(/\/+$/, "");
  const lines: string[] = [
    `# ${project.title}`,
    "",
    `> ${project.tagline}`,
    "",
    `- **Author:** ${data.identity.name} (${data.identity.headline})`,
    `- **Slug:** \`${project.slug}\``,
    `- **Context:** ${project.context}`,
    `- **Impact Metric:** ${project.keyMetric}`,
    `- **Access:** ${project.isPrivate ? "Private / Production" : "Live / Production"}`,
  ];

  if (project.liveUrl) {
    lines.push(`- **Live URL:** ${project.liveUrl}`);
  }
  if (project.repoUrl) {
    lines.push(`- **Repository:** ${project.repoUrl}`);
  }

  lines.push(
    `- **Web Spec:** ${base}/projects/${project.slug}`,
    `- **Tags:** ${project.tags.join(", ")}`,
    `- **Tech Stack:** ${project.techStack.join(", ")}`,
    "",
    "## Overview",
    "",
    project.description,
    "",
    "## System Architecture",
    "",
    "```text",
    project.architectureDiagram,
    "```",
    "",
    "## Navigation & Machine Endpoints",
    "",
    `- [Full Portfolio Dossier (llms.txt)](${base}/llms.txt)`,
    `- [Search Portfolio](${base}/api/search?q=${encodeURIComponent(project.title)})`,
    `- [MCP Endpoint](${base}/api/mcp) — call \`get_project_details\` with \`{"slug":"${project.slug}"}\``,
    ""
  );

  return lines.join("\n");
}

/**
 * Structured JSON payload for /api/profile.json
 */
export function formatProfileJson(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
) {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    ...data,
    projects: data.projects.map((project) => ({
      ...project,
      specUrl: `${base}/projects/${project.slug}`,
      markdownUrl: `${base}/projects/${project.slug}.md`,
    })),
    meta: {
      siteUrl: base,
      description:
        "Minimalist, dark-mode, terminal-inspired developer portfolio, built natively for humans and AI agents / LLMs.",
      resumeUrl: `${base}${data.identity.resumePath}`,
      endpoints: {
        llmsTxt: `${base}/llms.txt`,
        docs: `${base}/docs`,
        openapi: `${base}/openapi.json`,
        ask: `${base}/api/ask?q=`,
        search: `${base}/api/search?q=`,
        profileJson: `${base}/api/profile.json`,
        mcp: `${base}/api/mcp`,
        mcpServerCard: `${base}/.well-known/mcp/server-card.json`,
        apiCatalog: `${base}/.well-known/api-catalog`,
        sitemap: `${base}/sitemap.xml`,
      },
    },
  };
}

/**
 * Embedded Schema.org JSON-LD graph (WebSite + SearchAction + Person + SoftwareSourceCode)
 */
export function formatJsonLd(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
) {
  const base = siteUrl.replace(/\/+$/, "");
  const { identity, projects, skills, education, experience } = data;
  const sameAs = [identity.links.github, identity.links.linkedin];
  if (identity.links.upwork) sameAs.push(identity.links.upwork);

  const currentRole = experience.find((item) => item.isCurrent);
  const knowsAbout = skills.flatMap((group) => group.items);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: `${identity.name} — ${identity.headline}`,
        description:
          "Minimalist, dark-mode, terminal-inspired developer portfolio, built natively for humans and AI agents / LLMs.",
        author: { "@id": `${base}/#person` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${base}/api/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Person",
        "@id": `${base}/#person`,
        name: identity.name,
        jobTitle: identity.headline,
        description: identity.summary,
        url: base,
        email: `mailto:${identity.email}`,
        telephone: identity.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Islamabad",
          addressCountry: "PK",
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "hiring and engineering inquiries",
          email: identity.email,
          telephone: identity.phone,
          availableLanguage: ["English"],
        },
        sameAs,
        knowsAbout,
        ...(currentRole
          ? {
              worksFor: {
                "@type": "Organization",
                name: currentRole.company,
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Islamabad",
                  addressCountry: "PK",
                },
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "engineering",
                  email: identity.email,
                  telephone: identity.phone,
                },
              },
            }
          : {}),
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: education.institution,
        },
      },
      ...projects.map((project) => ({
        "@type": "SoftwareSourceCode",
        "@id": `${base}/#project-${project.slug}`,
        name: project.title,
        description: project.description,
        programmingLanguage: project.techStack,
        keywords: project.tags.join(", "),
        author: { "@id": `${base}/#person` },
        mainEntityOfPage: `${base}/projects/${project.slug}`,
        ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
        url: project.liveUrl ?? `${base}/projects/${project.slug}`,
      })),
    ],
  };
}

/**
 * Per-project JSON-LD (SoftwareSourceCode + BreadcrumbList)
 */
export function formatProjectJsonLd(
  project: ProjectItem,
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
) {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareSourceCode",
        "@id": `${base}/projects/${project.slug}#software`,
        name: project.title,
        description: project.description,
        programmingLanguage: project.techStack,
        keywords: project.tags.join(", "),
        url: project.liveUrl ?? `${base}/projects/${project.slug}`,
        mainEntityOfPage: `${base}/projects/${project.slug}`,
        ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
        author: {
          "@type": "Person",
          "@id": `${base}/#person`,
          name: data.identity.name,
          url: base,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: data.identity.name,
            item: base,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Work",
            item: `${base}/#work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: `${base}/projects/${project.slug}`,
          },
        ],
      },
    ],
  };
}
