"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { AskRagWidget } from "@/components/AskRagWidget";

interface HumanViewProps {
  profile: ProfileData;
  tokenCount: number;
  onSelectProject: (project: ProjectItem) => void;
  onSwitchToAgent: () => void;
}

const FILTER_OPTIONS = [
  { id: "all", label: "All" },
  { id: "agentic-workflows", label: "Agentic Workflows" },
  { id: "ai-pipeline", label: "AI Pipelines" },
  { id: "full-stack", label: "Full-Stack" },
  { id: "security", label: "Security" },
] as const;

const MARQUEE_ITEMS = [
  { text: "LLM systems", outline: false },
  { text: "AI agents", outline: true },
  { text: "RAG pipelines", outline: false },
  { text: "Agentic workflows", outline: true },
  { text: "MCP servers", outline: false },
  { text: "Full-stack", outline: true },
];

const PROJECT_LOGO_CONTAINER: Record<string, string> = {
  "omnia-sts": "bg-white p-1.5",
  "orion-ai": "bg-[#181818] p-0",
  vendoriq: "bg-[#121212] p-1",
  "vpn-express-ai": "bg-[#181818] p-0",
};

export function HumanView({
  profile,
  tokenCount,
  onSelectProject,
  onSwitchToAgent,
}: HumanViewProps) {
  const { identity, projects, experience, skills, education, achievements } =
    profile;
  const [activeTag, setActiveTag] = useState<string>("all");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [askExternal, setAskExternal] = useState<{
    text: string;
    nonce: number;
  } | null>(null);

  const handleAskSkill = (skill: string) => {
    setAskExternal({
      text: `Where has he used ${skill}?`,
      nonce: Date.now(),
    });
    const el = document.getElementById("ask");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const filteredProjects =
    activeTag === "all"
      ? projects
      : projects.filter((project) => project.tags.includes(activeTag));

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      onSuccess();
    }
  };

  const handleCopyEmail = () => {
    void copyText(identity.email, () => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    });
  };

  const agentEndpoints = [
    {
      href: "/llms.txt",
      path: "/llms.txt",
      desc: `Full LLM Markdown dossier (~${tokenCount.toLocaleString()} tok)`,
    },
    {
      href: "/docs",
      path: "/docs",
      desc: "API & Agent documentation",
    },
    {
      href: "/openapi.json",
      path: "/openapi.json",
      desc: "OpenAPI 3.1 schema",
    },
    {
      href: "/api/ask?q=What%20does%20he%20build%3F",
      path: "/api/ask?q=",
      desc: "Grounded RAG Q&A with citations",
    },
    {
      href: "/api/profile.json",
      path: "/api/profile.json",
      desc: "Structured JSON schema",
    },
    {
      href: "/api/mcp",
      path: "/api/mcp",
      desc: "Read-only MCP JSON-RPC 2.0 server",
    },
    {
      href: "/sitemap.xml",
      path: "/sitemap.xml",
      desc: "Sitemap & robots.txt",
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* EDITORIAL HERO */}
      <section className="pt-[clamp(64px,10vw,124px)] pb-16 sm:pb-20">
        <div className="container-x">
          {/* Quiet terminal metadata line */}
          <div className="mb-7 inline-flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#8f8f8f]">
            <span className="inline-flex items-center gap-2 text-[#34d399]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-65" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
              </span>
              <span>{identity.handle}</span>
            </span>
            <span className="text-white/20">/</span>
            <span>{identity.location}</span>
            <span className="text-white/20">/</span>
            <span>{identity.availability}</span>
          </div>

          {/* Oversized tight-tracked headline */}
          <h1 className="h-hero max-w-[960px] text-[#ededed]">
            Full-stack &amp; AI engineer building LLM systems that actually{" "}
            <span className="hl">ship</span>
          </h1>

          {/* Concise lead copy */}
          <p className="mt-7 max-w-[620px] text-[17px] leading-[1.6] text-[#8f8f8f] sm:text-[18px]">
            I&apos;m {identity.name}. {identity.heroPitch}
          </p>

          {/* Primary CTA row */}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={identity.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span>View resume</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onSwitchToAgent}
              className="btn-ghost"
            >
              <Terminal className="h-4 w-4 text-[#34d399]" />
              <span>Agent view</span>
            </button>

            <a
              href={identity.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#8f8f8f]" />
            </a>

            <a
              href={identity.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-4 w-4 text-[#8f8f8f]" />
            </a>
          </div>
        </div>
      </section>

      {/* EDGE-FADED TYPOGRAPHIC MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-7">
              <span
                className={`marquee-word ${
                  item.outline ? "marquee-outline" : "text-[#ededed]"
                }`}
              >
                {item.text}
              </span>
              <span className="marquee-dot" />
            </div>
          ))}
        </div>
      </div>

      {/* (01) ASK */}
      <section id="ask" className="sec" aria-labelledby="ask-heading">
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">(01) ask</div>

          <div>
            <div className="mb-7">
              <h2 id="ask-heading" className="h-section text-[#ededed]">
                Ask anything about me.
              </h2>
              <p className="mt-2.5 max-w-[520px] text-[15px] leading-relaxed text-[#8f8f8f]">
                A small RAG pipeline over my resume, case studies, and system
                specs. Every answer cites its source.
              </p>
            </div>

            <AskRagWidget profile={profile} externalQuestion={askExternal} />
          </div>
        </div>
      </section>

      {/* (02) WORK */}
      <section id="work" className="sec" aria-labelledby="work-heading">
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">(02) work</div>

          <div>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="work-heading" className="h-section text-[#ededed]">
                Selected systems
              </h2>
              <span className="font-mono text-xs text-[#8f8f8f]">
                {filteredProjects.length} of {projects.length} production systems
              </span>
            </div>

            {/* Clean rounded filter pills */}
            <div
              className="mt-6 flex flex-wrap gap-2"
              role="group"
              aria-label="Filter projects by category"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeTag === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveTag(option.id)}
                    className={`h-9 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-colors ${
                      isActive
                        ? "bg-[#ededed] text-[#0a0a0a]"
                        : "border border-white/[0.12] bg-transparent text-[#8f8f8f] hover:border-white/[0.28] hover:text-[#ededed]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {/* Editorial Hairline Project Rows */}
            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {filteredProjects.map((project, index) => {
                const logoFrame =
                  PROJECT_LOGO_CONTAINER[project.slug] ?? "bg-[#121212] p-1";
                const liveHost = project.liveUrl
                  ? project.liveUrl.replace(/^https?:\/\//, "")
                  : null;
                const num = String(index + 1).padStart(2, "0");

                return (
                  <article
                    key={project.slug}
                    className="group py-6 transition-colors"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      {/* Left: Official Project Logo Tile + Title + Description */}
                      <div className="flex min-w-0 items-start gap-4">
                        <Link
                          href={`/projects/${project.slug}`}
                          aria-label={`Open ${project.title} specification`}
                          className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] transition-transform duration-200 group-hover:scale-[1.04] ${logoFrame}`}
                        >
                          {project.logo ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={project.logo}
                              alt={`${project.title} logo`}
                              width={48}
                              height={48}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="font-mono text-xs font-semibold text-[#34d399]">
                              {project.title.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                            <span className="font-mono text-xs text-[#8f8f8f]">
                              {num}
                            </span>
                            <h3 className="text-[19px] font-medium tracking-tight text-[#ededed] transition-colors group-hover:text-[#34d399]">
                              <Link href={`/projects/${project.slug}`}>
                                {project.title}
                              </Link>
                            </h3>
                            {liveHost && project.liveUrl ? (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 font-mono text-[11px] text-[#8f8f8f] transition-colors hover:text-[#ededed]"
                              >
                                <span>{liveHost}</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </a>
                            ) : null}
                          </div>

                          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#8f8f8f]">
                            {project.tagline}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                            <span className="text-[#34d399]">
                              {project.keyMetric}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex shrink-0 items-center gap-3 pl-16 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="rounded-lg border border-white/[0.1] px-2.5 py-1.5 font-mono text-[11px] text-[#8f8f8f] transition-colors hover:border-white/[0.25] hover:text-[#ededed]"
                        >
                          Quick view
                        </button>

                        <Link
                          href={`/projects/${project.slug}`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#ededed] transition-colors hover:text-[#34d399]"
                        >
                          <span>Spec</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* (03) EXPERIENCE */}
      <section
        id="experience"
        className="sec"
        aria-labelledby="experience-heading"
      >
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">
            (03) experience
          </div>

          <div>
            <h2 id="experience-heading" className="h-section text-[#ededed]">
              Where I&apos;ve built
            </h2>

            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {experience.map((item) => (
                <article key={item.id} className="py-7">
                  <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-baseline">
                    <h3 className="text-[19px] font-medium tracking-tight text-[#ededed]">
                      {item.role}{" "}
                      <span className="font-normal text-[#8f8f8f]">
                        @ {item.company}
                      </span>
                    </h3>

                    <div className="flex items-center gap-2 font-mono text-xs text-[#8f8f8f]">
                      <span
                        className={item.isCurrent ? "text-[#34d399]" : ""}
                      >
                        {item.period}
                      </span>
                      <span className="text-white/20">·</span>
                      <span>{item.location}</span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {item.highlights.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-[14.5px] leading-relaxed text-[#8f8f8f]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34d399]/70"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Clean Resume CTA strip */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[14px] border border-white/[0.08] bg-[#121212] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-[#ededed]">
                  Prefer one page?
                </p>
                <p className="text-xs text-[#8f8f8f]">
                  Download the full PDF resume or inspect the machine-readable
                  Markdown dossier.
                </p>
              </div>
              <a
                href={identity.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary h-10 shrink-0 px-4 text-xs"
              >
                <span>Download PDF</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* (04) STACK */}
      <section id="stack" className="sec" aria-labelledby="stack-heading">
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">(04) stack</div>

          <div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="stack-heading" className="h-section text-[#ededed]">
                Tools &amp; technologies
              </h2>
              <span className="font-mono text-xs text-[#8f8f8f]">
                Click any skill to ask the RAG pipeline
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
              {skills.map((group) => (
                <div
                  key={group.category}
                  className="border-t border-white/[0.08] pt-4"
                >
                  <h3 className="font-mono text-xs lowercase tracking-wide text-[#8f8f8f]">
                    {group.category}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[15px] leading-relaxed text-[#ededed]">
                    {group.items.map((skill, idx) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleAskSkill(skill)}
                          className="transition-colors hover:text-[#34d399]"
                          title={`Ask where Humair used ${skill}`}
                        >
                          {skill}
                        </button>
                        {idx < group.items.length - 1 ? (
                          <span aria-hidden="true" className="text-white/25">
                            ·
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* (05) BACKGROUND */}
      <section
        id="background"
        className="sec"
        aria-labelledby="background-heading"
      >
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">
            (05) background
          </div>

          <div>
            <h2 id="background-heading" className="h-section text-[#ededed]">
              Education &amp; recognition
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
              {/* Education */}
              <div className="border-t border-white/[0.08] pt-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs lowercase text-[#8f8f8f]">
                    education
                  </span>
                  <span className="font-mono text-xs text-[#8f8f8f]">
                    {education.period}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-medium text-[#ededed]">
                  {education.degree}
                </h3>
                <p className="mt-1 text-sm text-[#8f8f8f]">
                  {education.institution} · {education.location}
                </p>
                <p className="mt-2 font-mono text-xs text-[#34d399]">
                  CGPA {education.cgpa}
                </p>

                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <p className="font-mono text-xs text-[#ededed]">
                    Final Year Project — {education.finalYearProject.name}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#8f8f8f]">
                    {education.finalYearProject.summary}
                  </p>
                </div>
              </div>

              {/* Achievements */}
              <div className="border-t border-white/[0.08] pt-5">
                <span className="font-mono text-xs lowercase text-[#8f8f8f]">
                  leadership &amp; awards
                </span>

                <div className="mt-3 divide-y divide-white/[0.08]">
                  {achievements.map((item) => (
                    <div key={item.title} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[15px] font-medium text-[#ededed]">
                          {item.title}
                        </h3>
                        <span className="shrink-0 font-mono text-xs text-[#34d399]">
                          {item.year}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#8f8f8f]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* (06) AGENTS & CONTACT */}
      <section id="connect" className="sec" aria-labelledby="connect-heading">
        <div className="container-x sec-grid">
          <div className="font-mono text-xs text-[#8f8f8f]">(06) connect</div>

          <div>
            <h2 id="connect-heading" className="h-section text-[#ededed]">
              For humans &amp; AI agents
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8f8f8f]">
              Every view, project page, Markdown dossier, grounded RAG answer,
              structured JSON payload, and MCP tool on this site is generated
              from one typed source of truth.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left: Direct Contact */}
              <div className="lg:col-span-5">
                <p className="font-mono text-xs lowercase text-[#8f8f8f]">
                  direct links
                </p>

                <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08] font-mono text-sm">
                  <div className="flex items-center justify-between gap-2 py-3">
                    <a
                      href={`mailto:${identity.email}`}
                      className="inline-flex min-w-0 items-center gap-2 truncate text-[#ededed] transition-colors hover:text-[#34d399]"
                    >
                      <span className="text-[#34d399]">↗</span>
                      <span className="truncate">{identity.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="shrink-0 rounded border border-white/[0.1] px-2 py-0.5 text-[11px] text-[#8f8f8f] hover:border-white/[0.25] hover:text-[#ededed]"
                    >
                      {copiedEmail ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <a
                    href={identity.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-3 text-[#ededed] transition-colors hover:text-[#34d399]"
                  >
                    <span className="text-[#34d399]">↗</span>
                    <span>
                      {identity.links.github.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "")}
                    </span>
                  </a>

                  <a
                    href={identity.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-3 text-[#ededed] transition-colors hover:text-[#34d399]"
                  >
                    <span className="text-[#34d399]">↗</span>
                    <span>
                      {identity.links.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "")}
                    </span>
                  </a>

                  <a
                    href={identity.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 py-3 text-[#ededed] transition-colors hover:text-[#34d399]"
                  >
                    <span className="text-[#34d399]">↗</span>
                    <span>Resume.pdf</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={onSwitchToAgent}
                  className="btn-primary mt-5 h-10 px-4 text-xs"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Open live Agent &amp; MCP Inspector</span>
                </button>
              </div>

              {/* Right: Machine-Readable Endpoints */}
              <div className="lg:col-span-7">
                <p className="font-mono text-xs lowercase text-[#8f8f8f]">
                  machine-readable endpoints
                </p>

                <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {agentEndpoints.map((ep) => (
                    <a
                      key={ep.path}
                      href={ep.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center"
                    >
                      <span className="font-mono text-xs text-[#ededed] transition-colors group-hover:text-[#34d399]">
                        {ep.path}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8f8f8f]">
                        <span>{ep.desc}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#34d399] group-hover:opacity-100" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MINIMAL 64PX FOOTER */}
      <footer className="border-t border-white/[0.08]">
        <div className="container-x flex flex-col items-start justify-between gap-2 py-5 font-mono text-xs text-[#8f8f8f] sm:h-16 sm:flex-row sm:items-center sm:py-0">
          <span>© 2026 {identity.name}</span>
          <div className="flex flex-wrap items-center gap-3">
            <a href="/llms.txt" className="hover:text-[#ededed]">
              llms.txt
            </a>
            <span className="text-white/20">·</span>
            <a
              href="/api/mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ededed]"
            >
              mcp
            </a>
            <span className="text-white/20">·</span>
            <a
              href={identity.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ededed]"
            >
              github
            </a>
            <span className="text-white/20">·</span>
            <a
              href={identity.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ededed]"
            >
              linkedin
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
