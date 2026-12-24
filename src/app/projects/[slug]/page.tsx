import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  Lock,
} from "lucide-react";
import { getSiteUrl, profile } from "@/data/profile";
import { formatProjectJsonLd } from "@/lib/formatters";
import { CopyButton } from "@/components/CopyButton";
import { ScrollProgress } from "@/components/ScrollProgress";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return profile.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  if (!project) return {};

  const siteUrl = getSiteUrl();
  return {
    title: `${project.title} — ${profile.identity.name}`,
    description: `${project.keyMetric}. ${project.tagline}`,
    alternates: {
      canonical: `${siteUrl}/projects/${project.slug}`,
      types: {
        "text/markdown": `${siteUrl}/projects/${project.slug}.md`,
      },
    },
    openGraph: {
      title: `${project.title} — ${profile.identity.name}`,
      description: `${project.keyMetric}. ${project.tagline}`,
      url: `${siteUrl}/projects/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — ${profile.identity.name}`,
      description: `${project.keyMetric}. ${project.tagline}`,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = profile.projects.findIndex((item) => item.slug === slug);
  if (index === -1) {
    notFound();
  }

  const project = profile.projects[index];
  const prevProject =
    index > 0
      ? profile.projects[index - 1]
      : profile.projects[profile.projects.length - 1];
  const nextProject =
    index < profile.projects.length - 1
      ? profile.projects[index + 1]
      : profile.projects[0];

  const siteUrl = getSiteUrl();
  const jsonLd = formatProjectJsonLd(project, siteUrl, profile);
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
  const mcpPayload = JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "get_project_details", arguments: { slug: project.slug } },
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <ScrollProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializedJsonLd }}
      />

      {/* Minimal Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="container-x flex h-full items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs sm:text-[13px]">
            <Link
              href="/"
              className="group inline-flex shrink-0 items-center gap-2 font-medium text-[#ededed] transition-colors hover:text-[#34d399]"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-[#27272A] bg-[#09090B] transition-colors group-hover:border-[#34d399]/60"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="20"
                  height="20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 11L15 16L9 21"
                    stroke="#10B981"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1="17"
                    y1="21"
                    x2="23"
                    y2="21"
                    stroke="#FAFAFA"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="hidden sm:inline">{profile.identity.name}</span>
            </Link>
            <span className="text-white/20">/</span>
            <Link
              href="/#work"
              className="shrink-0 text-[#8f8f8f] transition-colors hover:text-[#ededed]"
            >
              work
            </Link>
            <span className="text-white/20">/</span>
            <span className="truncate text-[#34d399]">{project.slug}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`/projects/${project.slug}.md`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-[#121212] px-3 font-mono text-xs text-[#8f8f8f] transition-colors hover:border-white/[0.28] hover:text-[#34d399]"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#34d399]" />
              <span>.md</span>
            </a>
            <a
              href={profile.identity.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-[10px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
            >
              Resume
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Project Hero */}
        <section className="pt-[clamp(48px,7vw,96px)] pb-14">
          <div className="container-x">
            <Link
              href="/#work"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8f8f8f] transition-colors hover:text-[#ededed]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All systems</span>
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs text-[#8f8f8f]">
              <span>({String(index + 1).padStart(2, "0")})</span>
              <span>{project.context}</span>
              <span className="text-white/20">·</span>
              {project.isPrivate ? (
                <span className="inline-flex items-center gap-1 text-[#8f8f8f]">
                  <Lock className="h-3 w-3" />
                  Private / Production
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[#34d399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                  Live / Production
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-4">
              {project.logo ? (
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.1] ${
                    project.slug === "omnia-sts"
                      ? "bg-white p-1.5"
                      : project.slug === "vendoriq"
                        ? "bg-[#121212] p-1"
                        : "bg-[#181818]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.logo}
                    alt={`${project.title} logo`}
                    width={56}
                    height={56}
                    className="h-full w-full object-contain"
                  />
                </span>
              ) : null}
              <h1 className="h-display text-[#ededed]">{project.title}</h1>
            </div>

            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[#8f8f8f]">
              {project.tagline}
            </p>

            <p className="mt-5 font-mono text-sm text-[#34d399]">
              ▸ {project.keyMetric}
            </p>

            {!project.isPrivate && (project.liveUrl || project.repoUrl) ? (
              <div className="mt-7 flex flex-wrap gap-3">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <span>
                      Visit {project.liveUrl.replace(/^https?:\/\//, "")}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost"
                  >
                    <span>Source repository</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>

        {/* (01) OVERVIEW & CASE STUDY */}
        <section className="sec" aria-labelledby="overview-heading">
          <div className="container-x sec-grid">
            <h2
              id="overview-heading"
              className="font-mono text-xs text-[#8f8f8f]"
            >
              (01) overview
            </h2>
            <div className="min-w-0 space-y-8">
              <p className="max-w-2xl text-[16px] leading-[1.7] text-[#ededed]/90">
                {project.description}
              </p>

              <div className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 md:grid-cols-2">
                <div>
                  <h3 className="font-mono text-xs lowercase text-[#8f8f8f]">
                    problem
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#8f8f8f]">
                    {project.caseStudy.challenge}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono text-xs lowercase text-[#8f8f8f]">
                    measured outcome
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#ededed]">
                    {project.caseStudy.outcome}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h3 className="font-mono text-xs lowercase text-[#8f8f8f]">
                  engineering approach
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {project.caseStudy.approach.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#8f8f8f]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34d399]"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* (02) ARCHITECTURE */}
        <section className="sec" aria-labelledby="architecture-heading">
          <div className="container-x sec-grid">
            <h2
              id="architecture-heading"
              className="font-mono text-xs text-[#8f8f8f]"
            >
              (02) architecture
            </h2>
            <div className="min-w-0">
              <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
                <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5 font-mono text-xs text-[#8f8f8f]">
                  <span className="truncate">{project.slug}.arch.txt</span>
                  <CopyButton
                    text={project.architectureDiagram}
                    label="Copy diagram"
                  />
                </div>
                <div className="w-full overflow-x-auto p-4 sm:p-6">
                  <pre className="w-max font-mono text-xs leading-6 text-[#ededed] sm:text-[13px]">
                    <code>{project.architectureDiagram}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* (03) STACK & TAGS */}
        <section className="sec" aria-labelledby="stack-heading">
          <div className="container-x sec-grid">
            <h2 id="stack-heading" className="font-mono text-xs text-[#8f8f8f]">
              (03) stack
            </h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <p className="font-mono text-xs lowercase text-[#8f8f8f]">
                  technologies
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/[0.12] px-3 py-1 font-mono text-xs text-[#ededed]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-mono text-xs lowercase text-[#8f8f8f]">
                  domain tags
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#34d399]/25 bg-[#34d399]/10 px-3 py-1 font-mono text-xs text-[#34d399]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* (04) AGENT ACCESS */}
        <section className="sec" aria-labelledby="agent-access-heading">
          <div className="container-x sec-grid">
            <h2
              id="agent-access-heading"
              className="font-mono text-xs text-[#8f8f8f]"
            >
              (04) agent access
            </h2>
            <div className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
                <a
                  href={`/projects/${project.slug}.md`}
                  className="text-[#ededed] hover:text-[#34d399]"
                >
                  ↗ /projects/{project.slug}.md
                </a>
                <a
                  href={`/api/projects/${project.slug}?format=json`}
                  className="text-[#ededed] hover:text-[#34d399]"
                >
                  ↗ JSON endpoint
                </a>
                <a
                  href="/llms.txt"
                  className="text-[#8f8f8f] hover:text-[#ededed]"
                >
                  ↗ /llms.txt
                </a>
              </div>

              <div className="flex min-w-0 flex-col gap-2.5 rounded-[10px] border border-white/[0.08] bg-[#121212] p-3 sm:flex-row sm:items-center sm:justify-between sm:px-3.5 sm:py-2.5">
                <code className="block min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[#ededed]">
                  POST /api/mcp → {mcpPayload}
                </code>
                <CopyButton
                  text={mcpPayload}
                  label="Copy JSON-RPC"
                  className="self-start sm:self-auto"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <nav
          aria-label="Adjacent projects"
          className="border-t border-white/[0.08] py-10"
        >
          <div className="container-x grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href={`/projects/${prevProject.slug}`}
              className="group rounded-[14px] border border-white/[0.08] bg-[#121212] p-5 transition-colors hover:border-white/[0.2]"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8f8f8f]">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous system</span>
              </span>
              <p className="mt-1.5 text-lg font-medium text-[#ededed] group-hover:text-[#34d399]">
                {prevProject.title}
              </p>
            </Link>

            <Link
              href={`/projects/${nextProject.slug}`}
              className="group rounded-[14px] border border-white/[0.08] bg-[#121212] p-5 text-left transition-colors hover:border-white/[0.2] sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8f8f8f]">
                <span>Next system</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <p className="mt-1.5 text-lg font-medium text-[#ededed] group-hover:text-[#34d399]">
                {nextProject.title}
              </p>
            </Link>
          </div>
        </nav>
      </main>
    </div>
  );
}
