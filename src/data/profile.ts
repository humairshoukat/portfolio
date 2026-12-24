export interface SocialLinks {
  github: string;
  linkedin: string;
  upwork?: string;
}

export interface Identity {
  name: string;
  handle: string;
  headline: string;
  location: string;
  availability: string;
  statusBanner: string;
  summary: string;
  heroPitch: string;
  email: string;
  phone: string;
  resumePath: string;
  links: SocialLinks;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  isCurrent: boolean;
  highlights: string[];
}

export interface ProjectCaseStudy {
  challenge: string;
  approach: string[];
  outcome: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  logo?: string;
  context: string;
  tagline: string;
  tags: string[];
  keyMetric: string;
  techStack: string[];
  isPrivate: boolean;
  liveUrl?: string;
  repoUrl?: string;
  description: string;
  caseStudy: ProjectCaseStudy;
  architectureDiagram: string;
}

export interface SkillGroup {
  category: "Full-Stack" | "AI/ML" | "Databases" | "DevOps";
  items: string[];
}

export interface EducationItem {
  institution: string;
  shortName: string;
  degree: string;
  cgpa: string;
  period: string;
  location: string;
  finalYearProject: {
    name: string;
    summary: string;
  };
}

export interface AchievementItem {
  title: string;
  year: string;
  organization: string;
  description: string;
}

export interface ProfileData {
  identity: Identity;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  education: EducationItem;
  achievements: AchievementItem[];
}

export const profile: ProfileData = {
  identity: {
    name: "Humair Shoukat",
    handle: "humair@dev:~$",
    headline: "Full-Stack & Applied AI Engineer",
    location: "Islamabad, PK",
    availability: "Open to Remote",
    statusBanner: "ONLINE // OPEN TO ROLES",
    summary:
      "Full-Stack & Applied AI Engineer with 3+ years of experience building production AI pipelines, multi-agent workflows, and scalable web applications for international clients across the US, UK, and Gulf. Proven track record of shipping high-impact systems, LLM applications, MVPs, and AI agents using Python, TypeScript, SQL, and AWS.",
    heroPitch:
      "3+ years building production AI pipelines, multi-agent workflows, and scalable web applications for clients across the US, UK, and Gulf. Shipping LLM systems, MVPs, and autonomous agents with Python, TypeScript, SQL, and AWS.",
    email: "humairshoukat@gmail.com",
    phone: "+92301-0515604",
    resumePath: "/Humair_Shoukat_Resume.pdf",
    links: {
      github: "https://github.com/humairshoukat",
      linkedin: "https://www.linkedin.com/in/humairshoukat/",
    },
  },
  experience: [
    {
      id: "invotyx-se2",
      company: "Invotyx",
      role: "Software Engineer II",
      period: "Jul 2025 – Present",
      location: "Islamabad, Pakistan",
      isCurrent: true,
      highlights: [
        "Engineered Omnia STS, an end-to-end structural inspection pipeline fine-tuning a YOLO11 model on 10,000+ custom-annotated images to detect defects from drone imagery and map detections onto 3D digital twin meshes.",
        "Architected Orion AI, a unified multi-model AI assistant integrating GPT, Claude, Gemini, Grok, and leading open-source models, to power multi-modal functionalities spanning chat, image generation, web search, AI docs, AI sheets, and AI slides.",
        "Developed VendorIQ, an LLM-driven document intelligence pipeline parsing unstructured PDF and DOCX vendor reports into structured analytics dashboards, paired with a conversational agent for business intelligence queries.",
        "Built an autonomous AI security agent for VPN Express to orchestrate encrypted tunnels and server routing via natural language, alongside a real-time mobile threat pipeline scanning push notifications and URLs for phishing and malware.",
        "Collaborated with cross-functional teams, including project managers and QA engineers, & utilized advanced AI tools (Claude, Codex) to accelerate development and deliver high-quality, user-focused software solutions, achieving a 95% project delivery success rate.",
      ],
    },
    {
      id: "invotyx-se1",
      company: "Invotyx",
      role: "Software Engineer I",
      period: "Jan 2024 – Jun 2025",
      location: "Islamabad, Pakistan",
      isCurrent: false,
      highlights: [
        "Deployed Dentyx's real-time voice transcription and asynchronous LLM pipeline, converting doctor-patient consultations into compliant clinical dental notes in under 60 seconds and increasing clinician chair time by 20%.",
        "Built Formatic, an AI task management engine featuring automated task prioritization (cutting project planning time by 30%) and real-time two-way synchronization between Google Workspace (Sheets, Forms, Tasks) and Kanban boards.",
        "Developed multiple full-stack web applications & MVPs using Python, Django, FastAPI, React, Next.js, Node.js, PostgreSQL, Redis, & AWS (S3, EC2, RDS) across SaaS, EdTech, HealthTech, and E-Commerce client platforms.",
      ],
    },
    {
      id: "upwork-freelance",
      company: "Upwork",
      role: "Software Engineer (Freelance)",
      period: "Jul 2024 – Jun 2026",
      location: "Remote",
      isCurrent: false,
      highlights: [
        "Earned Top Rated status (top 10% of global talent on Upwork) as a Full Stack AI Engineer by delivering end-to-end full-stack web applications, SaaS MVPs, AI agents, and microservices for international clients.",
        "Built multi-agent automated workflows and chatbots using Python, LangChain, OpenAI, Claude, Gemini, & n8n to boost clients' day-to-day operational efficiency by up to 50%.",
      ],
    },
  ],
  projects: [
    {
      slug: "omnia-sts",
      title: "Omnia STS",
      logo: "/logos/omnia-sts.jpg",
      context: "Invotyx · Software Engineer II",
      tagline:
        "End-to-end drone structural inspection pipeline mapping YOLO11 defect detections onto 3D digital twin meshes.",
      tags: ["computer-vision", "ai-pipeline"],
      keyMetric: "10,000+ custom-annotated images · YOLO11 -> 3D digital twin",
      techStack: ["Python", "YOLO11", "Computer Vision", "3D Digital Twins"],
      isPrivate: false,
      liveUrl: "https://omniasts.com",
      description:
        "Engineered an end-to-end structural inspection pipeline by fine-tuning a YOLO11 model on 10,000+ custom-annotated images to identify structural defects from high-resolution drone imagery and map detections directly onto 3D digital twin meshes.",
      caseStudy: {
        challenge:
          "Manual inspection of high-resolution drone imagery for structural defects is slow, error-prone, and difficult to localize accurately across complex 3D surfaces.",
        approach: [
          "Built an automated preprocessing and image tiling pipeline over 10,000+ custom-annotated structural defect images.",
          "Fine-tuned a YOLO11 computer vision model specifically for high-resolution aerial defect detection and localization.",
          "Projected detected defect coordinates directly onto 3D digital twin meshes for spatial inspection workflows.",
        ],
        outcome:
          "Delivered an end-to-end production inspection pipeline mapping YOLO11 detections from 10,000+ annotated images onto interactive 3D digital twins.",
      },
      architectureDiagram: [
        "  [ Drone Imagery Capture ]",
        "              |",
        "              v",
        "  [ Preprocessing & Tiling ] <--- (10,000+ Annotated Dataset)",
        "              |",
        "              v",
        "  [ Fine-Tuned YOLO11 Model ]",
        "              |",
        "              v",
        "  [ Defect Detection & Localization ]",
        "              |",
        "              v",
        "  [ 3D Digital Twin Mesh Projection ]",
      ].join("\n"),
    },
    {
      slug: "orion-ai",
      title: "Orion AI",
      logo: "/logos/orion-ai.png",
      context: "Invotyx · Software Engineer II",
      tagline:
        "Unified multi-model, multi-modal AI assistant spanning chat, image generation, web search, docs, sheets, and slides.",
      tags: ["ai-pipeline", "llm-pipeline", "ai-agents", "agentic-workflows", "full-stack"],
      keyMetric: "6+ AI modalities across GPT, Claude, Gemini, Grok & OSS",
      techStack: [
        "Python",
        "TypeScript",
        "Next.js",
        "LLMs",
        "GPT",
        "Claude",
        "Gemini",
        "Grok",
      ],
      isPrivate: false,
      liveUrl: "https://orionai.chat",
      description:
        "Architected a unified multi-model AI assistant integrating GPT, Claude, Gemini, Grok, and leading open-source models to power multi-modal workflows across chat, image generation, web search, AI docs, AI sheets, and AI slides.",
      caseStudy: {
        challenge:
          "Teams working across multiple foundation models and content formats face fragmented tools, inconsistent interfaces, and friction switching between providers.",
        approach: [
          "Designed a multi-model router and orchestration layer integrating GPT, Claude, Gemini, Grok, and leading open-source models behind one unified API.",
          "Built multi-modal streaming workspace modules spanning chat, live web search, image generation, AI docs, AI sheets, and AI slides.",
          "Engineered a responsive TypeScript/Next.js frontend backed by Python orchestration services for low-latency output streaming.",
        ],
        outcome:
          "Shipped a unified production AI workspace supporting 6+ modalities across top proprietary and open-source LLM providers.",
      },
      architectureDiagram: [
        "  [ Unified Workspace: Chat | Docs | Sheets | Slides | Image ]",
        "                              |",
        "                              v",
        "        [ Multi-Model Router & Orchestration Layer ]",
        "        +--------+---------+---------+--------+---------+",
        "        |        |         |         |        |         |",
        "        v        v         v         v        v         v",
        "      [GPT]  [Claude]  [Gemini]   [Grok]   [OSS]  [Web Search]",
        "                              |",
        "                              v",
        "        [ Multi-Modal Output Streaming & Generation ]",
      ].join("\n"),
    },
    {
      slug: "vendoriq",
      title: "VendorIQ",
      logo: "/logos/vendoriq.svg",
      context: "Invotyx · Software Engineer II",
      tagline:
        "LLM document intelligence pipeline turning unstructured PDF & DOCX vendor reports into analytics dashboards and BI Q&A.",
      tags: ["ai-pipeline", "llm-pipeline", "ai-agents", "agentic-workflows", "full-stack"],
      keyMetric: "Unstructured PDF/DOCX reports -> live BI dashboards + Q&A",
      techStack: [
        "Python",
        "LLMs",
        "RAG",
        "AI Agents",
        "PostgreSQL",
        "VectorDBs",
      ],
      isPrivate: false,
      liveUrl: "https://vendoriq.solutions",
      description:
        "Developed an LLM-driven document intelligence pipeline that parses unstructured PDF and DOCX vendor reports into structured analytics dashboards, paired with a conversational agent for natural-language business intelligence queries.",
      caseStudy: {
        challenge:
          "Vendor performance and compliance data trapped inside unstructured PDF and DOCX reports requires hours of manual review before teams can analyze trends.",
        approach: [
          "Built a document parsing and LLM extraction pipeline converting unstructured PDF and DOCX vendor reports into normalized schemas.",
          "Indexed extracted records in PostgreSQL for live analytics dashboards alongside VectorDB embeddings for semantic retrieval.",
          "Paired structured dashboards with a RAG-backed conversational agent enabling natural-language business intelligence queries.",
        ],
        outcome:
          "Transformed unstructured PDF and DOCX vendor reports into live analytics dashboards and conversational BI Q&A.",
      },
      architectureDiagram: [
        "        [ Unstructured Vendor Reports (PDF / DOCX) ]",
        "                              |",
        "                              v",
        "      [ Document Parser & LLM Extraction Pipeline ]",
        "                   +----------+----------+",
        "                   |                     |",
        "                   v                     v",
        "         [ Structured Store ]    [ Vector Index ]",
        "                   |                     |",
        "                   v                     v",
        "       [ Analytics Dashboards ]  [ Conversational BI Agent ]",
      ].join("\n"),
    },
    {
      slug: "vpn-express-ai",
      title: "VPN Express",
      logo: "/logos/vpn-express.png",
      context: "Invotyx · Software Engineer II",
      tagline:
        "Autonomous AI security agent for natural-language tunnel routing plus real-time mobile phishing & malware scanning.",
      tags: ["ai-agents", "agentic-workflows", "llm-pipeline", "security"],
      keyMetric: "Natural-language tunnel orchestration & real-time threat guard",
      techStack: ["Python", "AI Agents", "LLMs", "FastAPI", "Redis"],
      isPrivate: false,
      liveUrl: "https://bit.ly/vpn-express-app",
      description:
        "Built an autonomous AI security agent for VPN Express to orchestrate encrypted tunnels and server routing via natural language, alongside a real-time mobile threat pipeline scanning push notifications and URLs for phishing and malware.",
      caseStudy: {
        challenge:
          "Mobile VPN users struggle with manual server/routing controls and remain exposed to phishing and malicious links arriving through push notifications.",
        approach: [
          "Engineered an autonomous AI security agent with FastAPI and Redis that translates natural-language user intent into encrypted tunnel and server routing actions.",
          "Built a low-latency real-time threat pipeline inspecting incoming push notifications and URLs for phishing and malware indicators.",
          "Unified natural-language routing control and real-time threat protection inside a single mobile security backend.",
        ],
        outcome:
          "Shipped natural-language encrypted tunnel orchestration paired with real-time mobile phishing and malware protection.",
      },
      architectureDiagram: [
        "  [ Natural Language Intent ]      [ Push Notifications & URLs ]",
        "               |                                |",
        "               v                                v",
        "  [ Autonomous Security Agent ]    [ Real-Time Threat Pipeline ]",
        "               |                                |",
        "               v                                v",
        "  [ Encrypted Tunnel & Routing ]   [ Phishing & Malware Guard ]",
      ].join("\n"),
    },
  ],
  skills: [
    {
      category: "Full-Stack",
      items: [
        "Python",
        "Django",
        "FastAPI",
        "TypeScript",
        "JavaScript",
        "React",
        "Next.js",
        "Node.js",
      ],
    },
    {
      category: "AI/ML",
      items: [
        "LLMs",
        "RAG",
        "AI Agents",
        "LangChain",
        "MCP",
        "YOLO",
        "VectorDBs",
        "Prompt Engineering",
      ],
    },
    {
      category: "Databases",
      items: [
        "PostgreSQL",
        "pgvector",
        "MySQL",
        "Redis",
        "Supabase",
        "Firebase",
      ],
    },
    {
      category: "DevOps",
      items: [
        "Docker",
        "GitHub Actions CI/CD",
        "AWS (EC2, S3, RDS, Lambda)",
      ],
    },
  ],
  education: {
    institution: "National University of Modern Languages (NUML)",
    shortName: "NUML",
    degree: "Bachelor of Science in Computer Science (BSCS)",
    cgpa: "3.62 / 4.00",
    period: "2020 – 2024",
    location: "Islamabad, Pakistan",
    finalYearProject: {
      name: "Aghaaz (AI Career Counseling Platform)",
      summary:
        "Engineered an LLM-driven conversational career counselor and semantic matching pipeline that generates dynamic learning roadmaps and curates industry mentors, courses, and communities, cutting student career planning time by 50%.",
    },
  },
  achievements: [
    {
      title: "Google Developer Student Club Lead",
      year: "2022",
      organization: "Google",
      description:
        "Selected as 1 of 75 students in Pakistan to lead Google's Student Program at Campus.",
    },
    {
      title: "Microsoft Gold Student Ambassador",
      year: "2023",
      organization: "Microsoft",
      description:
        "Selected as 1 of 15 students in Pakistan to lead Microsoft's Student Program at Campus.",
    },
    {
      title: "Upwork Top Rated",
      year: "2024 – 2026",
      organization: "Upwork",
      description:
        "Top 10% of global talent on Upwork as a Full Stack AI Engineer delivering production web applications, SaaS MVPs, and AI agents.",
    },
  ],
};

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/+$/, "");

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}
