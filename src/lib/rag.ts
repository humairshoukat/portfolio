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

export interface RagAnswer {
  question: string;
  answer: string;
  source: string;
  sourceHref: string;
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
  "does",
  "this",
  "that",
  "there",
  "their",
  "know",
  "used",
  "using",
  "use",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));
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
        .map(
          (e) =>
            `${e.role} ${e.company} ${e.period} ${e.location} ${e.highlights.join(" ")}`
        )
        .join(" "),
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
        "relocation",
        "relocate",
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
        "linkedin",
        "github",
      ],
      answer: `Yes — currently open to remote roles and relocation. Based in ${identity.location}. Best reached via email at ${identity.email}, or on LinkedIn and GitHub.`,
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
        "top",
        "rated",
        "upwork",
        "recognition",
        "freelance",
      ],
      answer:
        "Earned Top Rated status on Upwork (top 10% of global talent, boosting client operational efficiency by up to 50% with multi-agent workflows), selected as 1 of 15 Microsoft Gold Student Ambassadors in Pakistan (2023), and 1 of 75 Google Developer Student Club Leads in Pakistan (2022).",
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
        "python",
        "typescript",
        "javascript",
        "django",
        "fastapi",
        "react",
        "next",
        "nextjs",
        "node",
        "langchain",
        "rag",
        "llms",
        "agents",
        "mcp",
        "postgres",
        "postgresql",
        "pgvector",
        "redis",
        "supabase",
        "firebase",
        "mysql",
        "docker",
        "aws",
        "devops",
        "cloud",
        "ci/cd",
        "n8n",
      ],
      answer: skills
        .map((g) => `${g.category}: ${g.items.join(", ")}`)
        .join(" · ") + ".",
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
      answer: `Shipped ${projects.length} flagship production systems: Omnia STS (YOLO11 drone inspection -> 3D digital twins), Orion AI (multi-model AI workspace across 6+ modalities), VendorIQ (LLM document intelligence & BI agent), VPN Express (autonomous AI security agent & threat guard), Dentyx (<60s clinical voice-to-notes), and Formatic (-30% planning time with 2-way Google Workspace sync).`,
      corpus: projects
        .map(
          (p) =>
            `${p.title} ${p.tagline} ${p.keyMetric} ${p.tags.join(" ")} ${p.techStack.join(" ")}`
        )
        .join(" "),
    },
    {
      id: "agents-mcp",
      source: "llms.txt#endpoints",
      sourceHref: "/llms.txt",
      keywords: [
        "agent",
        "agents",
        "llm",
        "llms",
        "llms.txt",
        "mcp",
        "markdown",
        "api",
        "json",
        "protocol",
        "machine",
        "endpoints",
        "crawler",
        "sitemap",
      ],
      answer:
        "This portfolio is natively agent-readable from a single source of truth: it serves /llms.txt, /llms-full.txt, per-project .md specs, Accept: text/markdown negotiation, /api/search, /api/profile.json, and a read-only MCP JSON-RPC 2.0 server at /api/mcp (with tools, resources, prompts, and /.well-known/mcp/server-card.json).",
      corpus:
        "llms.txt llms-full.txt markdown mcp json-rpc api search profile.json server-card api-catalog sitemap robots agentic",
    },
  ];

  // Add one dedicated RAG chunk per deployed project
  for (const project of projects) {
    chunks.push({
      id: `project-${project.slug}`,
      source: `projects/${project.slug}`,
      sourceHref: `/projects/${project.slug}`,
      projectSlug: project.slug,
      keywords: [
        project.slug,
        ...project.title.toLowerCase().split(/\s+/),
        ...project.tags.flatMap((t) => t.split("-")),
        ...project.techStack.map((t) => t.toLowerCase()),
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
        projectSlug: match.projectSlug,
        confidence: "high",
      };
    }
  }

  const queryTerms = Array.from(new Set(tokenize(question)));

  if (queryTerms.length === 0) {
    const summary = chunks[0];
    return {
      question,
      answer: summary.answer,
      source: summary.source,
      sourceHref: summary.sourceHref,
      confidence: "medium",
    };
  }

  // Compute IDF across chunks so rare terms (e.g. "yolo", "dental", "dentyx", "upwork", "cgpa") dominate
  const docCount = chunks.length;
  const df = new Map<string, number>();
  for (const term of queryTerms) {
    let count = 0;
    for (const chunk of chunks) {
      if (
        chunk.corpus.toLowerCase().includes(term) ||
        chunk.keywords.some((k) => k.includes(term))
      ) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  let bestChunk: RagChunk | null = null;
  let bestScore = 0;

  for (const chunk of chunks) {
    const corpusLower = chunk.corpus.toLowerCase();
    let score = 0;
    let matchedCount = 0;

    // Strong boost if exact project title/slug appears in question
    if (chunk.projectSlug) {
      const project = data.projects.find((p) => p.slug === chunk.projectSlug);
      if (
        project &&
        (normalized.includes(project.title.toLowerCase()) ||
          normalized.includes(project.slug.toLowerCase()))
      ) {
        score += 30;
      }
    }

    for (const term of queryTerms) {
      const idf = Math.log((docCount + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const exactWordRegex = new RegExp(
        `(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`,
        "i"
      );

      let termMatched = false;

      if (chunk.keywords.some((k) => k === term)) {
        score += 6 * idf;
        termMatched = true;
      } else if (chunk.keywords.some((k) => k.includes(term) || term.includes(k))) {
        score += 3 * idf;
        termMatched = true;
      }

      if (exactWordRegex.test(corpusLower)) {
        score += 4 * idf;
        termMatched = true;
      } else if (corpusLower.includes(term)) {
        score += 2 * idf;
        termMatched = true;
      }

      if (termMatched) matchedCount += 1;
    }

    if (queryTerms.length > 1 && matchedCount === queryTerms.length) {
      score += 5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestChunk = chunk;
    }
  }

  // If the question specifically asks about a skill/tech and matches both stack & a project,
  // prefer the concrete project chunk when a specific domain/tech is asked, or synthesize both!
  if (!bestChunk || bestScore < 2.5) {
    return {
      question,
      answer:
        "I only answer from Humair's verified resume and project specs, and I didn't find a direct match for that question. Try asking what he builds, where he's worked, his tech stack, availability, or a specific system like Omnia STS, Orion AI, VendorIQ, VPN Express, Dentyx, or Formatic.",
      source: "resume.pdf#verified-scope",
      sourceHref: data.identity.resumePath,
      confidence: "none",
    };
  }

  return {
    question,
    answer: bestChunk.answer,
    source: bestChunk.source,
    sourceHref: bestChunk.sourceHref,
    projectSlug: bestChunk.projectSlug,
    confidence: bestScore >= 7 ? "high" : "medium",
  };
}
