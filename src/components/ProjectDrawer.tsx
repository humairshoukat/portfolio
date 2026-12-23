"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, FileCode2, Lock, X } from "lucide-react";
import type { ProjectItem } from "@/data/profile";

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const [copiedDiagram, setCopiedDiagram] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [project, onClose]);

  useEffect(() => {
    setCopiedDiagram(false);
  }, [project?.slug]);

  if (!project) return null;

  const handleCopyDiagram = async () => {
    try {
      await navigator.clipboard.writeText(project.architectureDiagram);
    } catch {
      const area = document.createElement("textarea");
      area.value = project.architectureDiagram;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiedDiagram(true);
    window.setTimeout(() => setCopiedDiagram(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="animate-slide-in-right relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-white/[0.08] bg-[#0a0a0a]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#121212] px-5 py-4">
          <span className="font-mono text-xs tracking-wider text-[#8f8f8f]">
            system spec /{" "}
            <span className="text-[#34d399]">{project.slug}</span>
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#0a0a0a] px-2.5 py-1 font-mono text-xs text-[#8f8f8f] transition-colors hover:border-white/[0.25] hover:text-[#ededed]"
            aria-label="Close project specification"
          >
            <span>ESC</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs text-[#8f8f8f]">
                {project.context}
              </p>
              {project.isPrivate ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#121212] px-2.5 py-0.5 font-mono text-[11px] text-[#8f8f8f]">
                  <Lock className="h-3 w-3" />
                  Private / Production
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/30 bg-[#34d399]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#34d399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
                  Live / Production
                </span>
              )}
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              {project.logo ? (
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] ${
                    project.slug === "omnia-sts"
                      ? "bg-white p-1"
                      : project.slug === "vendoriq"
                        ? "bg-[#121212] p-0.5"
                        : "bg-[#181818]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.logo}
                    alt={`${project.title} logo`}
                    width={40}
                    height={40}
                    className="h-full w-full object-contain"
                  />
                </span>
              ) : null}
              <h2
                id="drawer-project-title"
                className="text-2xl font-medium tracking-tight text-[#ededed]"
              >
                {project.title}
              </h2>
            </div>

            <div className="mt-4 rounded-[10px] border border-[#34d399]/25 bg-[#34d399]/10 px-3.5 py-2.5 font-mono text-xs text-[#34d399]">
              ▸ IMPACT: {project.keyMetric}
            </div>
          </div>

          {/* Public links only when present — never broken links */}
          {!project.isPrivate && (project.liveUrl || project.repoUrl) ? (
            <div className="flex flex-wrap gap-2">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#ededed] px-3.5 py-2 text-xs font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
                >
                  <span>{project.liveUrl.replace(/^https?:\/\//, "")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-[#121212] px-3.5 py-2 text-xs font-medium text-[#ededed] transition-colors hover:border-white/[0.28] hover:text-[#34d399]"
                >
                  <span>Source Code</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : null}

          <div>
            <h3 className="font-mono text-xs lowercase tracking-wider text-[#8f8f8f]">
              overview
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#ededed]/90">
              {project.description}
            </p>
          </div>

          {/* Architecture Flow Diagram */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs lowercase tracking-wider text-[#8f8f8f]">
                architecture flow
              </h3>
              <button
                type="button"
                onClick={handleCopyDiagram}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#121212] px-2.5 py-1 font-mono text-[11px] text-[#8f8f8f] transition-colors hover:border-white/[0.25] hover:text-[#ededed]"
              >
                {copiedDiagram ? (
                  <>
                    <Check className="h-3 w-3 text-[#34d399]" />
                    <span className="text-[#34d399]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Diagram</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2.5 overflow-x-auto rounded-[12px] border border-white/[0.08] bg-[#121212] p-4">
              <pre className="w-max font-mono text-xs leading-6 text-[#ededed]">
                <code>{project.architectureDiagram}</code>
              </pre>
            </div>
          </div>

          {/* Stack & Tags */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs lowercase tracking-wider text-[#8f8f8f]">
                tech stack
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/[0.12] px-2.5 py-1 font-mono text-xs text-[#ededed]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs lowercase tracking-wider text-[#8f8f8f]">
                domain tags
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#34d399]/25 bg-[#34d399]/10 px-2.5 py-1 font-mono text-xs text-[#34d399]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#121212] px-5 py-3.5 font-mono text-[11px] text-[#8f8f8f]">
          <span className="truncate">
            MCP:{" "}
            <code className="text-[#ededed]">
              get_project_details({`{"slug":"${project.slug}"}`})
            </code>
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`/projects/${project.slug}.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#0a0a0a] px-2.5 py-1 text-[#8f8f8f] transition-colors hover:border-white/[0.25] hover:text-[#34d399]"
            >
              <FileCode2 className="h-3 w-3" />
              <span>.md</span>
            </a>
            <Link
              href={`/projects/${project.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg border border-[#34d399]/40 bg-[#34d399]/10 px-2.5 py-1 text-[#34d399] transition-colors hover:bg-[#34d399]/20"
            >
              <span>Full Page</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
