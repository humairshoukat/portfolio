import { profile, type ProfileData } from "@/data/profile";

export interface RagChunk {
  id: string;
  source: string;
  sourceHref: string;
  keywords: string[];
  answer: string;
  corpus: string;
  projectSlug?: string;
}

export interface RagSource {
  label: string;
  href: string;
}

export interface RagAnswer {
  question: string;
  answer: string;
  source: string;
  sourceHref: string;
  sources: RagSource[];
  projectSlug?: string;
  confidence: "high" | "medium" | "none";
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "do",
  "does",
  "did",
  "has",
  "have",
  "had",
  "can",
  "could",
  "would",
  "should",
  "what",
  "where",
  "when",
  "who",
  "how",
  "why",
  "which",
  "tell",
  "me",
  "about",
  "his",
  "he",
  "him",
  "humair",
  "shoukat",
  "you",
  "your",
  "of",
  "in",
  "on",
  "at",
  "to",
  "for",
  "with",
  "by",
  "from",
  "and",
  "or",
  "any",
  "some",
  "this",
  "that",
  "there",
  "their",
  "know",
  "used",
  "using",
  "use",
]);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWholeToken(haystack: string, needle: string): boolean {
  if (!needle) return false;
  const regex = new RegExp(
    `(^|[^a-z0-9])${escapeRegex(needle)}([^a-z0-9]|$)`,
    "i"
  );
  return regex.test(haystack);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./-]+/g, " ")
    .split(/\s+/)
    .map((raw) => raw.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));
}

function findMatchingSkill(
  normalizedQuestion: string,
  data: ProfileData
): { skill: string; category: string } | null {
  const allSkills = data.skills.flatMap((group) =>
    group.items.map((item) => ({ skill: item, category: group.category }))
  );

  // Sort longer skill names first (e.g. "Prompt Engineering" before "AI")
  allSkills.sort((a, b) => b.skill.length - a.skill.length);

  for (const entry of allSkills) {
    const lower = entry.skill.toLowerCase();
    // Exact full skill name match
    if (hasWholeToken(normalizedQuestion, lower)) {
      return entry;
    }
    // Handle parenthetical skills like "AWS (EC2, S3, RDS, Lambda)" or "GitHub Actions CI/CD"
    const baseName = lower.split("(")[0].trim();
    if (baseName && baseName !== lower && hasWholeToken(normalizedQuestion, baseName)) {
      return entry;
    }
    if (lower.includes("ci/cd") && hasWholeToken(normalizedQuestion, "ci/cd")) {
      return entry;
    }
    if (lower === "next.js" && hasWholeToken(normalizedQuestion, "nextjs")) {
      return entry;
    }
    if (lower === "node.js" && hasWholeToken(normalizedQuestion, "nodejs")) {
      return entry;
    }
    if (lower === "postgresql" && hasWholeToken(normalizedQuestion, "postgres")) {
      return entry;
    }
    if (lower === "yolo" && hasWholeToken(normalizedQuestion, "yolo11")) {
      return entry;
    }
  }

  return null;
}

function answerSkillQuestion(
  question: string,
  matched: { skill: string; category: string },
  data: ProfileData
): RagAnswer {
  const { skill, category } = matched;
  const searchKey = skill.split("(")[0].trim().toLowerCase();

  // Special case: MCP is implemented live on this portfolio
  if (searchKey === "mcp") {
    return {
      question,
      answer:
        "MCP (Model Context Protocol) is part of Humair's AI/ML stack — including this portfolio's live read-only JSON-RPC 2.0 MCP server at /api/mcp exposing tools, resources, and prompts.",
      source: "llms.txt#endpoints",
      sourceHref: "/llms.txt",
      sources: [
        { label: "llms.txt#endpoints", href: "/llms.txt" },
        { label: "docs#mcp", href: "/docs#mcp" },
      ],
      confidence: "high",
    };
  }

  const matchedProjects = data.projects.filter((project) => {
    const hay = `${project.title} ${project.techStack.join(" ")} ${project.tags.join(" ")} ${project.description}`.toLowerCase();
    if (searchKey === "yolo") {
      return hasWholeToken(hay, "yolo") || hasWholeToken(hay, "yolo11");
    }
    if (searchKey === "ai agents") {
      return (
        hasWholeToken(hay, "ai agents") ||
        project.tags.includes("ai-agents") ||
        project.tags.includes("agentic-workflows")
      );
    }
    return hasWholeToken(hay, searchKey);
  });

  const matchedRoles = data.experience.filter((exp) =>
    hasWholeToken(exp.highlights.join(" ").toLowerCase(), searchKey)
  );

  if (matchedProjects.length > 0) {
    const projectList = matchedProjects
      .map((p) => `${p.title} (${p.keyMetric})`)
      .join("; ");
    const roleNote =
      matchedRoles.length > 0
        ? ` Also applied in his work as ${matchedRoles.map((r) => `${r.role} @ ${r.company}`).join(" and ")}.`
        : "";

    const primary = matchedProjects[0];
    const primarySource =
      matchedProjects.length === 1
        ? { label: `projects/${primary.slug}`, href: `/projects/${primary.slug}` }
        : { label: "portfolio#work", href: "/#work" };
    const sources: RagSource[] = [primarySource];
    if (matchedRoles.length > 0) {
      sources.push({ label: "resume.pdf#experience", href: "/#experience" });
    }

    return {
      question,
      answer: `Yes — Humair used ${skill} in ${matchedProjects.length === 1 ? "the deployed system" : `${matchedProjects.length} deployed systems`}: ${projectList}.${roleNote}`,
      source: primarySource.label,
      sourceHref: primarySource.href,
      sources,
      projectSlug: matchedProjects.length === 1 ? primary.slug : undefined,
      confidence: "high",
    };
  }

  if (matchedRoles.length > 0) {
    const snippets = matchedRoles
      .map((r) => {
        const bullet = r.highlights.find((h) =>
          hasWholeToken(h.toLowerCase(), searchKey)
        );
        return bullet ? `${r.role} @ ${r.company}: ${bullet}` : `${r.role} @ ${r.company}`;
      })
      .join(" ");

    return {
      question,
      answer: `Yes — Humair used ${skill} in production experience. ${snippets}`,
      source: "resume.pdf#experience",
      sourceHref: "/#experience",
      sources: [
        { label: "resume.pdf#experience", href: "/#experience" },
        { label: "resume.pdf#skills", href: "/#stack" },
      ],
      confidence: "high",
    };
  }

  // Listed in core technical stack (e.g. Docker, pgvector, Supabase, Firebase, MySQL, GitHub Actions CI/CD)
  const group = data.skills.find((g) => g.category === category);
  const peers = group
    ? group.items.filter((i) => i !== skill).join(", ")
    : "";

  return {
    question,
    answer: `Yes — ${skill} is part of Humair's ${category} stack alongside ${peers}.`,
    source: "resume.pdf#skills",
    sourceHref: "/#stack",
    sources: [{ label: "resume.pdf#skills", href: "/#stack" }],
    confidence: "high",
  };
}

function buildKnowledgeChunks(data: ProfileData): RagChunk[] {
  const { identity, experience, projects, skills, education, achievements } =
    data;

  const chunks: RagChunk[] = [
    {
      id: "summary",
      source: "resume.pdf#summary",
      sourceHref: identity.resumePath,
      keywords: [
        "build",
        "builds",
        "building",
        "summary",
        "overview",
        "bio",
        "profile",
        "role",
        "engineer",
        "specialize",
        "specializes",
        "focus",
        "clients",
      ],
      answer:
        "Production AI pipelines, multi-agent workflows, and scalable web applications — LLM systems, MVPs, and autonomous agents for international clients across the US, UK, and Gulf, built with Python, TypeScript, SQL, and AWS.",
      corpus: `${identity.headline} ${identity.summary} ${identity.heroPitch}`,
    },
    {
      id: "experience-overview",
      source: "resume.pdf#experience",
      sourceHref: "/#experience",
      keywords: [
        "worked",
        "work",
        "experience",
        "career",
        "history",
        "companies",
        "company",
        "invotyx",
        "jobs",
        "roles",
        "background",
        "years",
      ],
      answer:
        "Currently Software Engineer II at Invotyx (Jul 2025 – Present, previously Software Engineer I from Jan 2024 – Jun 2025) in Islamabad, shipping production AI systems with a 95% delivery success rate — alongside freelance full-stack AI engineering on Upwork (Jul 2024 – Jun 2026), where he holds Top Rated (top 10%) status.",
      corpus: experience
        .map((e) => `${e.role} ${e.company} ${e.period} ${e.location}`)
        .join(" "),
    },
    {
      id: "experience-dentyx",
      source: "resume.pdf#experience",
      sourceHref: "/#experience",
      keywords: [
        "dentyx",
        "dental",
        "clinical",
        "healthtech",
        "healthcare",
        "voice",
        "transcription",
        "clinician",
        "doctor",
        "patient",
      ],
      answer:
        "As Software Engineer I at Invotyx, Humair deployed Dentyx's real-time voice transcription and asynchronous LLM pipeline, converting doctor-patient consultations into compliant clinical dental notes in under 60 seconds and increasing clinician chair time by 20%.",
      corpus:
        "Dentyx real-time voice transcription asynchronous LLM pipeline doctor patient consultations compliant clinical dental notes 60 seconds clinician chair time 20% HealthTech Invotyx",
    },
    {
      id: "experience-formatic",
      source: "resume.pdf#experience",
      sourceHref: "/#experience",
      keywords: [
        "formatic",
        "workspace",
        "sheets",
        "forms",
        "tasks",
        "kanban",
        "prioritization",
        "planning",
      ],
      answer:
        "As Software Engineer I at Invotyx, Humair built Formatic, an AI task management engine featuring automated task prioritization (cutting project planning time by 30%) and real-time two-way synchronization between Google Workspace (Sheets, Forms, Tasks) and Kanban boards.",
      corpus:
        "Formatic AI task management engine automated task prioritization 30% Google Workspace Sheets Forms Tasks Kanban boards Invotyx",
    },
    {
      id: "experience-upwork",
      source: "resume.pdf#experience",
      sourceHref: "/#experience",
      keywords: [
        "upwork",
        "freelance",
        "n8n",
        "openai",
        "chatbots",
        "microservices",
        "operational",
      ],
      answer:
        "As a Freelance Software Engineer on Upwork (Jul 2024 – Jun 2026), Humair earned Top Rated status (top 10% of global talent), shipping full-stack SaaS MVPs, microservices, and multi-agent automated workflows with Python, LangChain, OpenAI, Claude, Gemini, and n8n that boosted client operational efficiency by up to 50%.",
      corpus:
        "Upwork freelance Top Rated 10% global talent SaaS MVPs AI agents microservices Python LangChain OpenAI Claude Gemini n8n chatbots 50% operational efficiency",
    },
    {
      id: "availability",
      source: "resume.pdf#contact",
      sourceHref: "/#connect",
      keywords: [
        "available",
        "availability",
        "hire",
        "hiring",
        "open",
        "remote",
        "location",
        "based",
        "city",
        "country",
        "islamabad",
        "pakistan",
        "contact",
        "email",
        "reach",
        "phone",
        "number",
        "linkedin",
        "github",
      ],
      answer: `Yes — currently open to remote roles. Based in ${identity.location}. Best reached by email at ${identity.email}, phone at ${identity.phone}, or on LinkedIn and GitHub.`,
      corpus: `${identity.location} ${identity.availability} ${identity.statusBanner} ${identity.email} ${identity.phone} ${identity.links.github} ${identity.links.linkedin}`,
    },
    {
      id: "education",
      source: "resume.pdf#education",
      sourceHref: "/#background",
      keywords: [
        "study",
        "studying",
        "studied",
        "education",
        "degree",
        "university",
        "college",
        "numl",
        "bscs",
        "cgpa",
        "gpa",
        "graduated",
        "fyp",
        "final",
        "aghaaz",
      ],
      answer: `Graduated with a ${education.degree} from ${education.institution} (${education.period}, CGPA ${education.cgpa}). His Final Year Project, ${education.finalYearProject.name}, used an LLM conversational counselor and vector semantic matching to cut student career planning time by 50%.`,
      corpus: `${education.degree} ${education.institution} ${education.shortName} ${education.cgpa} ${education.period} ${education.finalYearProject.name} ${education.finalYearProject.summary}`,
    },
    {
      id: "achievements",
      source: "resume.pdf#achievements",
      sourceHref: "/#background",
      keywords: [
        "achievements",
        "awards",
        "leadership",
        "gdsc",
        "google",
        "microsoft",
        "ambassador",
        "recognition",
      ],
      answer:
        "Earned Top Rated status on Upwork (top 10% of global talent), selected as 1 of 15 Microsoft Gold Student Ambassadors in Pakistan (2023), and 1 of 75 Google Developer Student Club Leads in Pakistan (2022).",
      corpus: achievements
        .map((a) => `${a.title} ${a.organization} ${a.year} ${a.description}`)
        .join(" "),
    },
    {
      id: "stack",
      source: "resume.pdf#skills",
      sourceHref: "/#stack",
      keywords: [
        "stack",
        "tech",
        "skills",
        "technologies",
        "languages",
        "frameworks",
        "tools",
        "databases",
        "devops",
        "cloud",
      ],
      answer:
        skills.map((g) => `${g.category}: ${g.items.join(", ")}`).join(" · ") +
        ".",
      corpus: skills.map((g) => `${g.category} ${g.items.join(" ")}`).join(" "),
    },
    {
      id: "projects-overview",
      source: "portfolio#work",
      sourceHref: "/#work",
      keywords: [
        "projects",
        "systems",
        "portfolio",
        "shipped",
        "built",
        "case",
        "studies",
        "agentic",
        "workflows",
      ],
      answer: `Shipped ${projects.length} flagship production systems: Omnia STS (YOLO11 drone inspection -> 3D digital twins), Orion AI (multi-model AI workspace across 6+ modalities), VendorIQ (LLM document intelligence & BI agent), and VPN Express (autonomous AI security agent & threat guard).`,
      corpus: projects
        .map((p) => `${p.title} ${p.tagline} ${p.keyMetric}`)
        .join(" "),
    },
    {
      id: "agents-mcp",
      source: "llms.txt#endpoints",
      sourceHref: "/llms.txt",
      keywords: [
        "llms.txt",
        "markdown",
        "mcp",
        "json-rpc",
        "protocol",
        "machine",
        "endpoints",
        "crawler",
        "sitemap",
        "robots.txt",
      ],
      answer:
        "This portfolio is natively agent-readable from a single source of truth: it serves /llms.txt, per-project .md specs, Accept: text/markdown negotiation, /api/ask, /api/search, /api/profile.json, and a read-only MCP JSON-RPC 2.0 server at /api/mcp (with tools, resources, prompts, and /.well-known/mcp/server-card.json).",
      corpus:
        "llms.txt markdown mcp json-rpc api ask search profile.json server-card api-catalog sitemap robots agentic",
    },
  ];

  // Add one dedicated RAG chunk per deployed project (only meaningful keywords, no 2-letter "ai")
  for (const project of projects) {
    const tagKeywords = project.tags
      .flatMap((t) => [t, ...t.split("-")])
      .filter((k) => k.length >= 3);

    chunks.push({
      id: `project-${project.slug}`,
      source: `projects/${project.slug}`,
      sourceHref: `/projects/${project.slug}`,
      projectSlug: project.slug,
      keywords: [
        project.slug,
        ...project.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length >= 3),
        ...tagKeywords,
        ...project.techStack
          .map((t) => t.toLowerCase())
          .filter((t) => t.length >= 3),
      ],
      answer: `${project.title} (${project.context}): ${project.description} Key impact: ${project.keyMetric}. Built with ${project.techStack.join(", ")}.`,
      corpus: `${project.title} ${project.slug} ${project.context} ${project.tagline} ${project.description} ${project.keyMetric} ${project.tags.join(" ")} ${project.techStack.join(" ")}`,
    });
  }

  return chunks;
}

const DIRECT_PRESET_MAP: Record<string, string> = {
  "what does he build?": "summary",
  "where has he worked?": "experience-overview",
  "is he available?": "availability",
  "what is his tech stack?": "stack",
  "what did he study?": "education",
  "what are his projects?": "projects-overview",
};

export function answerPortfolioQuestion(
  rawQuestion: string,
  data: ProfileData = profile
): RagAnswer {
  const question = rawQuestion.trim();
  const chunks = buildKnowledgeChunks(data);

  if (!question) {
    const summary = chunks[0];
    return {
      question: "What does he build?",
      answer: summary.answer,
      source: summary.source,
      sourceHref: summary.sourceHref,
      sources: [{ label: summary.source, href: summary.sourceHref }],
      confidence: "high",
    };
  }

  const normalized = question.toLowerCase();
  const directId = DIRECT_PRESET_MAP[normalized];
  if (directId) {
    const match = chunks.find((c) => c.id === directId);
    if (match) {
      return {
        question,
        answer: match.answer,
        source: match.source,
        sourceHref: match.sourceHref,
        sources: [{ label: match.source, href: match.sourceHref }],
        projectSlug: match.projectSlug,
        confidence: "high",
      };
    }
  }

  // Direct project name match always wins cleanly
  for (const project of data.projects) {
    if (
      hasWholeToken(normalized, project.title.toLowerCase()) ||
      hasWholeToken(normalized, project.slug.toLowerCase())
    ) {
      const chunk = chunks.find((c) => c.projectSlug === project.slug);
      if (chunk) {
        return {
          question,
          answer: chunk.answer,
          source: chunk.source,
          sourceHref: chunk.sourceHref,
          sources: [{ label: chunk.source, href: chunk.sourceHref }],
          projectSlug: chunk.projectSlug,
          confidence: "high",
        };
      }
    }
  }

  // Skill-focused queries (e.g. clicking a stack chip "Where has he used FastAPI?" or asking "Does he know Docker?")
  const matchedSkill = findMatchingSkill(normalized, data);
  const queryTerms = Array.from(new Set(tokenize(question)));
  if (matchedSkill && queryTerms.length <= 4) {
    return answerSkillQuestion(question, matchedSkill, data);
  }

  if (queryTerms.length === 0) {
    const summary = chunks[0];
    return {
      question,
      answer: summary.answer,
      source: summary.source,
      sourceHref: summary.sourceHref,
      sources: [{ label: summary.source, href: summary.sourceHref }],
      confidence: "medium",
    };
  }

  // Whole-token IDF scoring (prevents false positives like "Rails"->"ai", "Go"->"Google", "Java"->"JavaScript")
  const docCount = chunks.length;
  const df = new Map<string, number>();
  for (const term of queryTerms) {
    let count = 0;
    for (const chunk of chunks) {
      if (
        hasWholeToken(chunk.corpus, term) ||
        chunk.keywords.some((k) => k === term)
      ) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  const scoredChunks: Array<{ chunk: RagChunk; score: number }> = [];

  for (const chunk of chunks) {
    let score = 0;
    let matchedCount = 0;

    for (const term of queryTerms) {
      const idf = Math.log((docCount + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      let termMatched = false;

      if (chunk.keywords.some((k) => k === term)) {
        score += 6 * idf;
        termMatched = true;
      }

      if (hasWholeToken(chunk.corpus, term)) {
        score += 4 * idf;
        termMatched = true;
      }

      if (termMatched) matchedCount += 1;
    }

    if (queryTerms.length > 1 && matchedCount === queryTerms.length) {
      score += 5;
    }

    if (score > 0) {
      scoredChunks.push({ chunk, score });
    }
  }

  scoredChunks.sort((a, b) => b.score - a.score);
  const top = scoredChunks[0];

  if (!top || top.score < 4) {
    if (matchedSkill) {
      return answerSkillQuestion(question, matchedSkill, data);
    }

    return {
      question,
      answer:
        "I only answer from Humair's verified resume and project specs, and I didn't find a direct match for that question. Try asking what he builds, where he's worked, his tech stack, availability, or a specific system like Omnia STS, Orion AI, VendorIQ, or VPN Express.",
      source: "resume.pdf#verified-scope",
      sourceHref: data.identity.resumePath,
      sources: [
        { label: "resume.pdf#verified-scope", href: data.identity.resumePath },
      ],
      confidence: "none",
    };
  }

  // Multi-fact synthesis: when a broad question strongly matches a second distinct source, combine both
  const second = scoredChunks.find(
    (entry) =>
      entry.chunk.source !== top.chunk.source &&
      entry.score >= Math.max(6, top.score * 0.65)
  );

  if (second && queryTerms.length >= 2) {
    return {
      question,
      answer: `${top.chunk.answer} ${second.chunk.answer}`,
      source: top.chunk.source,
      sourceHref: top.chunk.sourceHref,
      sources: [
        { label: top.chunk.source, href: top.chunk.sourceHref },
        { label: second.chunk.source, href: second.chunk.sourceHref },
      ],
      projectSlug: top.chunk.projectSlug,
      confidence: "high",
    };
  }

  return {
    question,
    answer: top.chunk.answer,
    source: top.chunk.source,
    sourceHref: top.chunk.sourceHref,
    sources: [{ label: top.chunk.source, href: top.chunk.sourceHref }],
    projectSlug: top.chunk.projectSlug,
    confidence: top.score >= 7 ? "high" : "medium",
  };
}
