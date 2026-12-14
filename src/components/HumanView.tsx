"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  GraduationCap,
  Lock,
  Mail,
  Terminal,
} from "lucide-react";
import type { ProfileData, ProjectItem } from "@/data/profile";

interface HumanViewProps {
  profile: ProfileData;
  siteUrl: string;
  onSelectProject: (project: ProjectItem) => void;
  onSelectProjectBySlug: (slug: string) => void;
  onSwitchToAgent: () => void;
}

const FILTER_OPTIONS = [
  { id: "all", label: "All Systems" },
  { id: "ai-agents", label: "AI Agents" },
  { id: "llm-pipeline", label: "LLM Pipelines" },
  { id: "computer-vision", label: "Computer Vision" },
  { id: "full-stack", label: "Full-Stack" },
] as const;

export function HumanView({
  profile,
  siteUrl,
  onSelectProject,
  onSelectProjectBySlug,
  onSwitchToAgent,
}: HumanViewProps) {
  const { identity, projects, experience, skills, education, achievements } =
    profile;
  const [activeTag, setActiveTag] = useState<string>("all");
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const curlCommand = `curl ${siteUrl}`;

  const filteredProjects =
    activeTag === "all"
      ? projects
      : projects.filter((project) => project.tags.includes(activeTag));

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
    } catch {
      // Fallback for restricted clipboard contexts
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

  const handleCopyCurl = () => {
    void copyText(curlCommand, () => {
      setCopiedCurl(true);
      window.setTimeout(() => setCopiedCurl(false), 2000);
    });
  };

  const handleCopyEmail = () => {
    void copyText(identity.email, () => {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    });
  };

  return (
    <div className="animate-fade-in">
      {/* HERO */}
      <section className="relative border-b border-[#27272A]">
        <div
          aria-hidden="true"
          className="hud-grid-bg pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)]"
        />
        <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#A1A1AA]">
            <span className="inline-flex items-center gap-2 text-[#10B981]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              {identity.location}
            </span>
            <span aria-hidden="true" className="text-[#3F3F46]">
              {"//"}
            </span>
            <span>{identity.availability}</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#FAFAFA] sm:text-5xl">
            {identity.name}
          </h1>

          <p className="mt-2 font-mono text-base text-[#10B981] sm:text-lg">
            {identity.headline}
          </p>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
            {identity.heroPitch}
          </p>

          {/* Social & Direct Links */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <a
              href={identity.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-3 py-1.5 font-mono text-xs text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:text-[#10B981]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
            </a>

            <a
              href={identity.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-3 py-1.5 font-mono text-xs text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:text-[#10B981]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
            </a>

            {identity.links.upwork ? (
              <a
                href={identity.links.upwork}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-3 py-1.5 font-mono text-xs text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:text-[#10B981]"
              >
                <span>Upwork</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
              </a>
            ) : null}

            <div className="inline-flex items-center overflow-hidden rounded border border-[#27272A] bg-[#111113]">
              <a
                href={`mailto:${identity.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs text-[#FAFAFA] transition-colors hover:text-[#10B981]"
              >
                <Mail className="h-3.5 w-3.5 text-[#10B981]" />
                <span>{identity.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="border-l border-[#27272A] px-2 py-1.5 text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#FAFAFA]"
                aria-label="Copy email address"
                title="Copy email"
              >
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 text-[#10B981]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Copyable Terminal Widget */}
          <div className="mt-8 max-w-xl">
            <div className="flex items-center justify-between gap-3 rounded border border-[#27272A] bg-[#111113] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs sm:text-sm">
                <Terminal className="h-4 w-4 shrink-0 text-[#10B981]" />
                <span className="select-none text-[#10B981]">$</span>
                <code className="truncate text-[#FAFAFA]">{curlCommand}</code>
              </div>

              <button
                type="button"
                onClick={handleCopyCurl}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA]"
                aria-label="Copy curl command"
              >
                {copiedCurl ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 font-mono text-[11px] text-[#A1A1AA]">
              Returns an ANSI terminal resume in CLI · Add{" "}
              <code className="text-[#FAFAFA]">-H &quot;Accept: text/markdown&quot;</code>{" "}
              for raw LLM context.
            </p>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="mx-auto max-w-5xl space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {/* 01 // DEPLOYED SYSTEMS */}
        <section id="projects" aria-labelledby="projects-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs tracking-wider text-[#10B981]">
                01 // DEPLOYED SYSTEMS
              </p>
              <h2
                id="projects-heading"
                className="mt-1 text-2xl font-semibold tracking-tight text-[#FAFAFA]"
              >
                Production AI Pipelines &amp; Applications
              </h2>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter projects by category"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeTag === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setActiveTag(option.id)}
                    className={`rounded border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      isActive
                        ? "border-[#10B981]/50 bg-[#10B981]/10 text-[#10B981]"
                        : "border-[#27272A] bg-[#111113] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#FAFAFA]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProjects.map((project, index) => {
              const spanFull =
                filteredProjects.length % 2 === 1 &&
                index === filteredProjects.length - 1;
              const liveLabel = project.liveUrl
                ? project.liveUrl.replace(/^https?:\/\//, "")
                : null;

              return (
                <div
                  key={project.slug}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProject(project)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                  className={`group flex cursor-pointer flex-col justify-between rounded border border-[#27272A] bg-[#111113] p-5 text-left transition-colors hover:border-[#3F3F46] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#10B981] ${
                    spanFull ? "md:col-span-2" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-mono text-base font-semibold text-[#FAFAFA] transition-colors group-hover:text-[#10B981]">
                          {project.title}
                        </h3>
                        <p className="mt-0.5 font-mono text-[11px] text-[#A1A1AA]">
                          {project.context}
                        </p>
                      </div>

                      {project.liveUrl && liveLabel ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex shrink-0 items-center gap-1 rounded border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#FAFAFA] transition-colors hover:border-[#10B981]/50 hover:text-[#10B981]"
                          title={`Open ${project.title} (${liveLabel})`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                          <span>{liveLabel}</span>
                          <ArrowUpRight className="h-3 w-3 text-[#A1A1AA]" />
                        </a>
                      ) : project.isPrivate ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#A1A1AA]">
                          <Lock className="h-2.5 w-2.5" />
                          Private / Production
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 font-mono text-xs font-medium text-[#10B981]">
                      ▸ {project.keyMetric}
                    </p>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                      {project.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.techStack.length > 5 ? (
                        <span className="rounded border border-[#27272A] bg-[#09090B] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                          +{project.techStack.length - 5}
                        </span>
                      ) : null}
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#A1A1AA] transition-colors group-hover:text-[#10B981]">
                      <span>Architecture</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 02 // EXECUTION LOG */}
        <section id="experience" aria-labelledby="experience-heading">
          <p className="font-mono text-xs tracking-wider text-[#10B981]">
            02 // EXECUTION LOG
          </p>
          <h2
            id="experience-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-[#FAFAFA]"
          >
            Experience
          </h2>

          <div className="mt-7 space-y-6 border-l border-[#27272A] pl-5 sm:pl-7">
            {experience.map((item) => (
              <article
                key={item.id}
                className="relative rounded border border-[#27272A] bg-[#111113] p-5"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] top-6 h-2.5 w-2.5 rounded-full border-2 border-[#09090B] sm:-left-[33px] ${
                    item.isCurrent ? "bg-[#10B981]" : "bg-[#3F3F46]"
                  }`}
                />

                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-[#FAFAFA]">
                      {item.role}{" "}
                      <span className="font-mono text-sm font-normal text-[#A1A1AA]">
                        @ {item.company}
                      </span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span
                      className={
                        item.isCurrent ? "text-[#10B981]" : "text-[#A1A1AA]"
                      }
                    >
                      {item.period}
                    </span>
                    <span aria-hidden="true" className="text-[#3F3F46]">
                      ·
                    </span>
                    <span className="text-[#A1A1AA]">{item.location}</span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {item.highlights.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#A1A1AA]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 font-mono text-xs leading-none text-[#10B981]"
                      >
                        ›
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 03 // STACK & CREDENTIALS */}
        <section id="stack" aria-labelledby="stack-heading">
          <p className="font-mono text-xs tracking-wider text-[#10B981]">
            03 // STACK &amp; CREDENTIALS
          </p>
          <h2
            id="stack-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-[#FAFAFA]"
          >
            Technical Stack, Education &amp; Recognition
          </h2>

          {/* Skills Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {skills.map((group) => (
              <div
                key={group.category}
                className="rounded border border-[#27272A] bg-[#111113] p-5"
              >
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
                  {group.category}
                </h3>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-xs text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Education & Achievements */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded border border-[#27272A] bg-[#111113] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#10B981]">
                    <GraduationCap className="h-4 w-4" />
                    Education
                  </span>
                  <span className="font-mono text-xs text-[#A1A1AA]">
                    {education.period}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold text-[#FAFAFA]">
                  {education.degree}
                </h3>
                <p className="mt-1 text-sm text-[#A1A1AA]">
                  {education.institution} · {education.location}
                </p>

                <div className="mt-3 inline-flex items-center rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-xs text-[#FAFAFA]">
                  CGPA:{" "}
                  <span className="ml-1.5 text-[#10B981]">
                    {education.cgpa}
                  </span>
                </div>
              </div>

              <div className="mt-5 border-t border-[#27272A] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs font-medium text-[#FAFAFA]">
                    FYP — {education.finalYearProject.name}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProjectBySlug(education.finalYearProject.slug)
                    }
                    className="shrink-0 font-mono text-[11px] text-[#10B981] hover:underline"
                  >
                    Inspect →
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  {education.finalYearProject.summary}
                </p>
              </div>
            </div>

            <div className="rounded border border-[#27272A] bg-[#111113] p-5">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#10B981]">
                <Award className="h-4 w-4" />
                Achievements &amp; Leadership
              </span>

              <div className="mt-4 space-y-4">
                {achievements.map((item) => (
                  <div
                    key={item.title}
                    className="border-b border-[#27272A] pb-3.5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#FAFAFA]">
                        {item.title}
                      </h3>
                      <span className="shrink-0 font-mono text-[11px] text-[#10B981]">
                        {item.year}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* AGENT CONNECT FOOTER */}
      <footer className="border-t border-[#27272A] bg-[#0B0B0D]">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs tracking-wider text-[#10B981]">
                04 // AGENT CONNECT
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#FAFAFA]">
                Native Interface for AI Agents &amp; CLI Tools
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#A1A1AA]">
                Every human view, Markdown file, terminal card, JSON response,
                and MCP tool on this site is generated from a single typed data
                source so human and machine profiles never drift out of sync.
              </p>
            </div>

            <button
              type="button"
              onClick={onSwitchToAgent}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1.5 font-mono text-xs text-[#10B981] transition-colors hover:bg-[#10B981]/20 sm:self-auto"
            >
              <span>Inspect [ AGENT ] Mode</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded border border-[#27272A] bg-[#111113] p-3.5 transition-colors hover:border-[#3F3F46]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#FAFAFA] group-hover:text-[#10B981]">
                  /llms.txt
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA] group-hover:text-[#10B981]" />
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
                GET · text/plain · Index
              </p>
            </a>

            <a
              href="/llms-full.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded border border-[#27272A] bg-[#111113] p-3.5 transition-colors hover:border-[#3F3F46]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#FAFAFA] group-hover:text-[#10B981]">
                  /llms-full.txt
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA] group-hover:text-[#10B981]" />
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
                GET · text/markdown · Full
              </p>
            </a>

            <a
              href="/api/profile.json"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded border border-[#27272A] bg-[#111113] p-3.5 transition-colors hover:border-[#3F3F46]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#FAFAFA] group-hover:text-[#10B981]">
                  /api/profile.json
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA] group-hover:text-[#10B981]" />
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
                GET · application/json
              </p>
            </a>

            <a
              href="/api/mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded border border-[#27272A] bg-[#111113] p-3.5 transition-colors hover:border-[#3F3F46]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-[#FAFAFA] group-hover:text-[#10B981]">
                  /api/mcp
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA] group-hover:text-[#10B981]" />
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#A1A1AA]">
                POST · MCP JSON-RPC 2.0
              </p>
            </a>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#27272A] pt-6 font-mono text-[11px] text-[#A1A1AA] sm:flex-row sm:items-center">
            <span>
              {identity.name} · {identity.headline}
            </span>
            <span>{identity.email}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
