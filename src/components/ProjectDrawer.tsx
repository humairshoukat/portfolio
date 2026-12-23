"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, FileCode2, Lock, X } from "lucide-react";
import type { ProjectItem } from "@/data/profile";

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const [copiedDiagram, setCopiedDiagram] = useState(false);

  useEffect(() => {
    if (!project) return;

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
              <p className="font-mono text-xs text-[#A1A1AA]">
                {project.context}
              </p>
              {project.isPrivate ? (
                <span className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-2.5 py-0.5 font-mono text-[11px] text-[#A1A1AA]">
                  <Lock className="h-3 w-3" />
                  Private / Production
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#10B981]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  Live / Production
                </span>
              )}
            </div>

            <h2
              id="drawer-project-title"
              className="mt-2 text-2xl font-semibold tracking-tight text-[#FAFAFA]"
            >
              {project.title}
            </h2>

            <div className="mt-4 rounded border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-2.5 font-mono text-xs text-[#10B981]">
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
                  className="inline-flex items-center gap-1.5 rounded border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1.5 font-mono text-xs text-[#10B981] transition-colors hover:bg-[#10B981]/20"
                >
                  <span>
                    {project.liveUrl.replace(/^https?:\/\//, "")}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-3 py-1.5 font-mono text-xs text-[#FAFAFA] hover:border-[#3F3F46] hover:text-[#10B981]"
                >
                  <span>Source Code</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          ) : null}

          <div>
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
              Overview
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
              {project.description}
            </p>
          </div>

          {/* Architecture Flow Diagram */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
                Architecture Flow
              </h3>
              <button
                type="button"
                onClick={handleCopyDiagram}
                className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA]"
              >
                {copiedDiagram ? (
                  <>
                    <Check className="h-3 w-3 text-[#10B981]" />
                    <span className="text-[#10B981]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Diagram</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2.5 overflow-x-auto rounded border border-[#27272A] bg-[#111113] p-4">
              <pre className="font-mono text-xs leading-6 text-[#FAFAFA]">
                <code>{project.architectureDiagram}</code>
              </pre>
            </div>
          </div>

          {/* Stack & Tags */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
                Tech Stack
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[#27272A] bg-[#111113] px-2.5 py-1 font-mono text-xs text-[#FAFAFA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
                MCP Tags
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1 font-mono text-xs text-[#10B981]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] bg-[#111113] px-5 py-3 font-mono text-[11px] text-[#A1A1AA]">
          <span className="truncate">
            MCP:{" "}
            <code className="text-[#FAFAFA]">
              get_project_details({`{"slug":"${project.slug}"}`})
            </code>
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={`/projects/${project.slug}.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[#27272A] bg-[#09090B] px-2 py-1 text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#10B981]"
            >
              <FileCode2 className="h-3 w-3" />
              <span>.md</span>
            </a>
            <Link
              href={`/projects/${project.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-1 text-[#10B981] transition-colors hover:bg-[#10B981]/20"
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
