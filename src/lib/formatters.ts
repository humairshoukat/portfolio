import { getSiteUrl, profile, type ProfileData } from "@/data/profile";

/**
 * Rough GPT/Claude BPE token estimator (~4 chars per token, rounded to nearest 10).
 */
export function estimateTokens(text: string): number {
  const approx = Math.ceil(text.length / 4);
  return Math.max(10, Math.round(approx / 10) * 10);
}

/**
 * Concise llms.txt index following the llmstxt.org convention.
 */
export function formatLlmsTxt(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): string {
  const { identity, skills } = data;
  const base = siteUrl.replace(/\/+$/, "");

  const lines: string[] = [
    `# ${identity.name}`,
    "",
    `> ${identity.headline} (${identity.location} · ${identity.availability}). ${identity.summary}`,
    "",
    "## Machine-Readable Endpoints",
    "",
    `- [Full Markdown Dossier](${base}/llms-full.txt): Complete biography, work history, deployed AI systems with architecture diagrams, skills, and education.`,
    `- [Structured JSON Profile](${base}/api/profile.json): Typed JSON payload generated directly from the portfolio source of truth.`,
    `- [Model Context Protocol (MCP)](${base}/api/mcp): Read-only JSON-RPC 2.0 endpoint exposing \`get_profile\`, \`list_projects\`, \`get_project_details\`, \`get_experience\`, and \`get_contact\`.`,
    `- [Terminal CLI Resume](${base}/api/cli): ANSI-colored resume (also returned by default when requesting \`${base}\` via \`curl\`).`,
    `- [Resume PDF](${base}${identity.resumePath}): Printable 1-page PDF resume.`,
    "",
    "## Core Links",
    "",
    `- Website: ${base}`,
    `- GitHub: ${identity.links.github}`,
    `- LinkedIn: ${identity.links.linkedin}`,
  ];

  if (identity.links.upwork) {
    lines.push(`- Upwork: ${identity.links.upwork}`);
  }

  lines.push(
    `- Email: mailto:${identity.email}`,
    "",
    "## Core Technical Stack",
    "",
    ...skills.map((group) => `- **${group.category}:** ${group.items.join(", ")}`),
    ""
  );

  return lines.join("\n");
}

/**
 * Complete, clean Markdown dossier for /llms-full.txt and Agent Mode UI.
 */
export function formatLlmsFull(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): string {
  const { identity, experience, projects, skills, education, achievements } =
    data;
  const base = siteUrl.replace(/\/+$/, "");

  const lines: string[] = [
    `# ${identity.name} — ${identity.headline}`,
    "",
    `- **Location:** ${identity.location} (${identity.availability})`,
    `- **Status:** ${identity.statusBanner}`,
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
    "## Summary",
    "",
    identity.summary,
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
    "## Agent & API Endpoints",
    "",
    `- \`GET ${base}/llms.txt\` — Concise Markdown index`,
    `- \`GET ${base}/llms-full.txt\` — Full Markdown dossier (this document)`,
    `- \`GET ${base}/api/profile.json\` — Structured JSON profile`,
    `- \`GET ${base}/api/cli\` — ANSI-colored terminal resume`,
    `- \`POST ${base}/api/mcp\` — Read-only MCP JSON-RPC 2.0 server`,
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
    meta: {
      siteUrl: base,
      resumeUrl: `${base}${data.identity.resumePath}`,
      endpoints: {
        llmsTxt: `${base}/llms.txt`,
        llmsFullTxt: `${base}/llms-full.txt`,
        profileJson: `${base}/api/profile.json`,
        cli: `${base}/api/cli`,
        mcp: `${base}/api/mcp`,
      },
    },
  };
}

/**
 * Embedded Schema.org JSON-LD graph (Person + SoftwareSourceCode)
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
        sameAs,
        knowsAbout,
        ...(currentRole
          ? {
              worksFor: {
                "@type": "Organization",
                name: currentRole.company,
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
        ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
        ...(project.liveUrl ? { url: project.liveUrl } : { url: base }),
      })),
    ],
  };
}

// ---------------------------------------------------------------------------
// ANSI Terminal CLI Resume Formatter (<= 80 visible characters wide)
// ---------------------------------------------------------------------------

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  emerald: "\x1b[38;5;42m",
  cyan: "\x1b[38;5;45m",
  white: "\x1b[97m",
  gray: "\x1b[38;5;248m",
  border: "\x1b[38;5;240m",
};

const BOX_WIDTH = 80;
const INNER_WIDTH = BOX_WIDTH - 4; // "│ " + content + " │"

function stripAnsi(input: string): string {
  return input.replace(/\x1b\[[0-9;]*m/g, "");
}

function visibleLength(input: string): number {
  return stripAnsi(input).length;
}

function padRightVisible(input: string, width: number): string {
  const len = visibleLength(input);
  if (len >= width) return input;
  return input + " ".repeat(width - len);
}

function wrapText(text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const result: string[] = [];
  let line = "";

  for (const word of words) {
    if (!line) {
      line = word;
    } else if (line.length + 1 + word.length <= maxWidth) {
      line += " " + word;
    } else {
      result.push(line);
      line = word;
    }
  }
  if (line) result.push(line);
  return result.length ? result : [""];
}

function boxTop(): string {
  return `${ANSI.border}┌${"─".repeat(BOX_WIDTH - 2)}┐${ANSI.reset}`;
}

function boxBottom(): string {
  return `${ANSI.border}└${"─".repeat(BOX_WIDTH - 2)}┘${ANSI.reset}`;
}

function boxDivider(title?: string): string {
  if (!title) {
    return `${ANSI.border}├${"─".repeat(BOX_WIDTH - 2)}┤${ANSI.reset}`;
  }
  const label = ` ${title} `;
  const remaining = Math.max(0, BOX_WIDTH - 3 - label.length);
  return `${ANSI.border}├─${ANSI.emerald}${ANSI.bold}${label}${ANSI.reset}${ANSI.border}${"─".repeat(remaining)}┤${ANSI.reset}`;
}

function boxLine(content: string = ""): string {
  const padded = padRightVisible(content, INNER_WIDTH);
  return `${ANSI.border}│${ANSI.reset} ${padded} ${ANSI.border}│${ANSI.reset}`;
}

function boxWrapped(
  text: string,
  color: string = ANSI.gray,
  prefix: string = "",
  continuationPrefix: string = ""
): string[] {
  const firstWidth = INNER_WIDTH - visibleLength(prefix);
  const wrapped = wrapText(text, firstWidth);
  return wrapped.map((chunk, idx) => {
    const lead = idx === 0 ? prefix : continuationPrefix;
    return boxLine(`${lead}${color}${chunk}${ANSI.reset}`);
  });
}

export function formatCliResume(
  siteUrl: string = getSiteUrl(),
  data: ProfileData = profile
): string {
  const { identity, experience, projects, skills, education, achievements } =
    data;
  const base = siteUrl.replace(/\/+$/, "");

  const out: string[] = [
    "",
    boxTop(),
    boxLine(
      `${ANSI.emerald}${ANSI.bold}●${ANSI.reset} ${ANSI.white}${ANSI.bold}${identity.name.toUpperCase()}${ANSI.reset}  ${ANSI.dim}│${ANSI.reset}  ${ANSI.cyan}${identity.headline}${ANSI.reset}`
    ),
    boxLine(
      `${ANSI.gray}${identity.location} (${identity.availability})${ANSI.reset}  ${ANSI.dim}│${ANSI.reset}  ${ANSI.emerald}${identity.statusBanner}${ANSI.reset}`
    ),
    boxLine(
      `${ANSI.gray}${identity.email}${ANSI.reset}  ${ANSI.dim}·${ANSI.reset}  ${ANSI.gray}${identity.links.github.replace("https://", "")}${ANSI.reset}`
    ),
    boxDivider("SUMMARY"),
    ...boxWrapped(identity.summary, ANSI.gray),
    boxDivider("DEPLOYED SYSTEMS"),
  ];

  for (const project of projects) {
    const displayHost = project.liveUrl
      ? project.liveUrl.replace(/^https?:\/\//, "")
      : null;
    const titlePart = displayHost
      ? `${ANSI.white}${ANSI.bold}${project.title}${ANSI.reset} ${ANSI.cyan}(${displayHost})${ANSI.reset}`
      : `${ANSI.white}${ANSI.bold}${project.title}${ANSI.reset}`;
    const metricPart = `${ANSI.emerald}${project.keyMetric}${ANSI.reset}`;
    const rawHeader = displayHost
      ? `${project.title} (${displayHost})`
      : project.title;
    const rawCombined = `${rawHeader} — ${project.keyMetric}`;
    if (rawCombined.length <= INNER_WIDTH) {
      out.push(
        boxLine(`${titlePart} ${ANSI.dim}—${ANSI.reset} ${metricPart}`)
      );
    } else {
      out.push(boxLine(titlePart));
      out.push(...boxWrapped(project.keyMetric, ANSI.emerald, "  ", "  "));
    }
    out.push(...boxWrapped(project.tagline, ANSI.gray, "  ", "  "));
    out.push(
      ...boxWrapped(
        `[${project.techStack.join(" · ")}]`,
        ANSI.dim,
        "  ",
        "  "
      )
    );
  }

  out.push(boxDivider("EXPERIENCE"));
  for (const exp of experience) {
    const left = `${ANSI.white}${ANSI.bold}${exp.role}${ANSI.reset} ${ANSI.gray}@ ${exp.company}${ANSI.reset}`;
    const right = `${ANSI.cyan}${exp.period}${ANSI.reset}`;
    const gap = Math.max(
      1,
      INNER_WIDTH - visibleLength(left) - visibleLength(right)
    );
    out.push(boxLine(`${left}${" ".repeat(gap)}${right}`));
    for (const highlight of exp.highlights.slice(0, 3)) {
      out.push(
        ...boxWrapped(
          highlight,
          ANSI.gray,
          `${ANSI.emerald}›${ANSI.reset} `,
          "  "
        )
      );
    }
  }

  out.push(boxDivider("TECHNICAL SKILLS"));
  for (const group of skills) {
    const label = `${ANSI.white}${ANSI.bold}${group.category.padEnd(11)}${ANSI.reset}`;
    out.push(
      ...boxWrapped(
        group.items.join(", "),
        ANSI.gray,
        `${label} `,
        " ".repeat(12)
      )
    );
  }

  out.push(boxDivider("EDUCATION & ACHIEVEMENTS"));
  out.push(
    boxLine(
      `${ANSI.white}${ANSI.bold}${education.degree}${ANSI.reset} ${ANSI.dim}(CGPA ${education.cgpa})${ANSI.reset}`
    )
  );
  out.push(
    boxLine(
      `${ANSI.gray}${education.institution} · ${education.period}${ANSI.reset}`
    )
  );
  for (const ach of achievements) {
    out.push(
      ...boxWrapped(
        `${ach.title} (${ach.year}): ${ach.description}`,
        ANSI.gray,
        `${ANSI.emerald}★${ANSI.reset} `,
        "  "
      )
    );
  }

  out.push(boxDivider("AGENT & MACHINE ENDPOINTS"));
  const endpoints: Array<[string, string]> = [
    ["Markdown", `curl -H "Accept: text/markdown" ${base}`],
    ["llms.txt", `${base}/llms.txt`],
    ["JSON API", `${base}/api/profile.json`],
    ["MCP RPC", `POST ${base}/api/mcp`],
    ["LinkedIn", identity.links.linkedin],
    ["Resume", `${base}${identity.resumePath}`],
  ];
  for (const [label, value] of endpoints) {
    out.push(
      ...boxWrapped(
        value,
        ANSI.gray,
        `${ANSI.cyan}${label.padEnd(8)}${ANSI.reset}  `,
        " ".repeat(10)
      )
    );
  }
  out.push(boxBottom(), "");

  return out.join("\n");
}
