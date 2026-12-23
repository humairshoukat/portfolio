import { getSiteUrl, profile, type ProfileData } from "@/data/profile";

export type SearchResultType =
  | "project"
  | "experience"
  | "skill"
  | "education"
  | "achievement";

export interface SearchResultItem {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
  snippet: string;
  url: string;
  markdownUrl?: string;
  tags?: string[];
  score: number;
  matchedTerms: string[];
}

export interface SearchResponse {
  query: string;
  type: SearchResultType | "all";
  total: number;
  results: SearchResultItem[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWholeToken(haystack: string, term: string): boolean {
  const regex = new RegExp(
    `(^|[^a-z0-9])${escapeRegex(term)}([^a-z0-9]|$)`,
    "i"
  );
  return regex.test(haystack);
}

function tokenize(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9+#./-]+/g, " ")
        .split(/\s+/)
        .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
        .filter((term) => term.length > 0)
    )
  );
}

function scoreFields(
  fields: Array<{ text: string; weight: number }>,
  terms: string[],
  rawQuery: string
): { score: number; matchedTerms: string[] } {
  const normalizedQuery = rawQuery.trim().toLowerCase();
  const matched = new Set<string>();
  let score = 0;

  for (const field of fields) {
    const hay = field.text.toLowerCase();
    if (!hay) continue;

    if (normalizedQuery.length >= 3 && hasWholeToken(hay, normalizedQuery)) {
      score += field.weight * 2.5;
    }

    for (const term of terms) {
      if (hasWholeToken(hay, term)) {
        matched.add(term);
        score += field.weight * 1.75;
      } else if (term.length >= 5 && hay.includes(term)) {
        matched.add(term);
        score += field.weight * 0.75;
      }
    }
  }

  if (terms.length > 1 && matched.size === terms.length) {
    score += 10;
  }

  return {
    score: Math.round(score * 10) / 10,
    matchedTerms: Array.from(matched),
  };
}

export function searchPortfolio(
  query: string,
  options?: {
    type?: SearchResultType | "all";
    limit?: number;
    siteUrl?: string;
    data?: ProfileData;
  }
): SearchResponse {
  const data = options?.data ?? profile;
  const base = (options?.siteUrl ?? getSiteUrl()).replace(/\/+$/, "");
  const typeFilter = options?.type ?? "all";
  const limit = Math.max(1, Math.min(options?.limit ?? 20, 50));
  const cleanQuery = query.trim();
  const terms = tokenize(cleanQuery);

  const items: SearchResultItem[] = [];

  if (terms.length === 0) {
    if (typeFilter === "all" || typeFilter === "project") {
      for (const project of data.projects) {
        items.push({
          type: "project",
          id: project.slug,
          title: project.title,
          subtitle: project.context,
          snippet: `${project.keyMetric} — ${project.tagline}`,
          url: `${base}/projects/${project.slug}`,
          markdownUrl: `${base}/projects/${project.slug}.md`,
          tags: project.tags,
          score: 10,
          matchedTerms: [],
        });
      }
    }

    if (typeFilter === "experience") {
      for (const exp of data.experience) {
        items.push({
          type: "experience",
          id: exp.id,
          title: `${exp.role} @ ${exp.company}`,
          subtitle: `${exp.period} · ${exp.location}`,
          snippet: exp.highlights[0] ?? "",
          url: `${base}/#experience`,
          markdownUrl: `${base}/llms.txt`,
          score: 10,
          matchedTerms: [],
        });
      }
    }

    if (typeFilter === "skill") {
      for (const group of data.skills) {
        items.push({
          type: "skill",
          id: group.category.toLowerCase(),
          title: group.category,
          subtitle: `${group.items.length} technologies`,
          snippet: group.items.join(", "),
          url: `${base}/#stack`,
          markdownUrl: `${base}/llms.txt`,
          tags: group.items,
          score: 10,
          matchedTerms: [],
        });
      }
    }

    if (typeFilter === "education") {
      const edu = data.education;
      items.push({
        type: "education",
        id: "education-numl",
        title: edu.degree,
        subtitle: `${edu.institution} · CGPA ${edu.cgpa} (${edu.period})`,
        snippet: `FYP: ${edu.finalYearProject.name} — ${edu.finalYearProject.summary}`,
        url: `${base}/#background`,
        markdownUrl: `${base}/llms.txt`,
        score: 10,
        matchedTerms: [],
      });
    }

    if (typeFilter === "achievement") {
      for (const ach of data.achievements) {
        items.push({
          type: "achievement",
          id: ach.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: ach.title,
          subtitle: `${ach.organization} · ${ach.year}`,
          snippet: ach.description,
          url: `${base}/#background`,
          markdownUrl: `${base}/llms.txt`,
          score: 10,
          matchedTerms: [],
        });
      }
    }

    return {
      query: cleanQuery,
      type: typeFilter,
      total: items.length,
      results: items.slice(0, limit),
    };
  }

  // Projects
  if (typeFilter === "all" || typeFilter === "project") {
    for (const project of data.projects) {
      const scored = scoreFields(
        [
          { text: project.title, weight: 8 },
          { text: project.slug, weight: 6 },
          { text: project.techStack.join(" "), weight: 6 },
          { text: project.tags.join(" "), weight: 5 },
          { text: project.keyMetric, weight: 5 },
          { text: project.tagline, weight: 4 },
          { text: project.description, weight: 3 },
          { text: project.context, weight: 2 },
        ],
        terms,
        cleanQuery
      );

      if (scored.score > 0) {
        items.push({
          type: "project",
          id: project.slug,
          title: project.title,
          subtitle: project.context,
          snippet: `${project.keyMetric} — ${project.tagline}`,
          url: `${base}/projects/${project.slug}`,
          markdownUrl: `${base}/projects/${project.slug}.md`,
          tags: project.tags,
          score: scored.score,
          matchedTerms: scored.matchedTerms,
        });
      }
    }
  }

  // Experience
  if (typeFilter === "all" || typeFilter === "experience") {
    for (const exp of data.experience) {
      const scored = scoreFields(
        [
          { text: `${exp.role} ${exp.company}`, weight: 7 },
          { text: exp.location, weight: 2 },
          { text: exp.period, weight: 2 },
          { text: exp.highlights.join(" "), weight: 4 },
        ],
        terms,
        cleanQuery
      );

      if (scored.score > 0) {
        const bestHighlight =
          exp.highlights.find((h) =>
            terms.some((t) => hasWholeToken(h, t))
          ) ??
          exp.highlights[0] ??
          "";

        items.push({
          type: "experience",
          id: exp.id,
          title: `${exp.role} @ ${exp.company}`,
          subtitle: `${exp.period} · ${exp.location}`,
          snippet: bestHighlight,
          url: `${base}/#experience`,
          markdownUrl: `${base}/llms.txt`,
          score: scored.score,
          matchedTerms: scored.matchedTerms,
        });
      }
    }
  }

  // Skills
  if (typeFilter === "all" || typeFilter === "skill") {
    for (const group of data.skills) {
      const scored = scoreFields(
        [
          { text: group.category, weight: 6 },
          { text: group.items.join(" "), weight: 7 },
        ],
        terms,
        cleanQuery
      );

      if (scored.score > 0) {
        items.push({
          type: "skill",
          id: group.category.toLowerCase(),
          title: `${group.category} Stack`,
          subtitle: `${group.items.length} skills`,
          snippet: group.items.join(" · "),
          url: `${base}/#stack`,
          markdownUrl: `${base}/llms.txt`,
          tags: group.items,
          score: scored.score,
          matchedTerms: scored.matchedTerms,
        });
      }
    }
  }

  // Education
  if (typeFilter === "all" || typeFilter === "education") {
    const edu = data.education;
    const scored = scoreFields(
      [
        { text: edu.degree, weight: 6 },
        { text: `${edu.institution} ${edu.shortName}`, weight: 6 },
        { text: edu.finalYearProject.name, weight: 5 },
        { text: edu.finalYearProject.summary, weight: 3 },
        { text: `cgpa ${edu.cgpa} ${edu.location}`, weight: 3 },
      ],
      terms,
      cleanQuery
    );

    if (scored.score > 0) {
      items.push({
        type: "education",
        id: "education-numl",
        title: edu.degree,
        subtitle: `${edu.institution} · CGPA ${edu.cgpa} (${edu.period})`,
        snippet: `FYP: ${edu.finalYearProject.name} — ${edu.finalYearProject.summary}`,
        url: `${base}/#background`,
        markdownUrl: `${base}/llms.txt`,
        score: scored.score,
        matchedTerms: scored.matchedTerms,
      });
    }
  }

  // Achievements
  if (typeFilter === "all" || typeFilter === "achievement") {
    for (const ach of data.achievements) {
      const scored = scoreFields(
        [
          { text: ach.title, weight: 7 },
          { text: ach.organization, weight: 5 },
          { text: ach.description, weight: 4 },
          { text: ach.year, weight: 2 },
        ],
        terms,
        cleanQuery
      );

      if (scored.score > 0) {
        items.push({
          type: "achievement",
          id: ach.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          title: ach.title,
          subtitle: `${ach.organization} · ${ach.year}`,
          snippet: ach.description,
          url: `${base}/#background`,
          markdownUrl: `${base}/llms.txt`,
          score: scored.score,
          matchedTerms: scored.matchedTerms,
        });
      }
    }
  }

  items.sort((a, b) => b.score - a.score);

  return {
    query: cleanQuery,
    type: typeFilter,
    total: items.length,
    results: items.slice(0, limit),
  };
}

export function formatSearchMarkdown(response: SearchResponse): string {
  const lines: string[] = [
    `# Portfolio Search Results${response.query ? `: "${response.query}"` : ""}`,
    "",
    `- **Filter:** ${response.type}`,
    `- **Matches:** ${response.total}`,
    "",
  ];

  if (response.results.length === 0) {
    lines.push(
      "No matching items found. Try querying a skill (e.g. `Python`, `FastAPI`, `RAG`, `YOLO`), project (`Omnia`, `Orion`, `VendorIQ`, `VPN Express`), or domain (`healthtech`, `security`).",
      ""
    );
    return lines.join("\n");
  }

  for (const item of response.results) {
    lines.push(
      `## [${item.title}](${item.url}) (\`${item.type}\`)`,
      `*${item.subtitle}*`,
      "",
      item.snippet
    );
    if (item.markdownUrl) {
      lines.push(`- **Markdown:** ${item.markdownUrl}`);
    }
    if (item.matchedTerms.length > 0) {
      lines.push(`- **Matched:** ${item.matchedTerms.join(", ")}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
