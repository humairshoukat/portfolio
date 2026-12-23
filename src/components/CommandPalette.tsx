"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code2,
  Cpu,
  FileText,
  GraduationCap,
  Search,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { searchPortfolio, type SearchResultItem } from "@/lib/search";

interface CommandPaletteProps {
  open: boolean;
  initialQuery?: string;
  profile: ProfileData;
  siteUrl: string;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSwitchToAgent: () => void;
  onNavigateSection: (sectionId: string) => void;
}

interface QuickAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  initialQuery = "",
  profile,
  siteUrl,
  onClose,
  onSelectProject,
  onSwitchToAgent,
  onNavigateSection,
}: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open, initialQuery]);

  const searchResponse = useMemo(
    () =>
      searchPortfolio(query, {
        siteUrl,
        data: profile,
        limit: 10,
      }),
    [query, siteUrl, profile]
  );

  const quickActions: QuickAction[] = useMemo(
    () => [
      {
        id: "agent-mode",
        label: "Switch to [ AGENT ] Inspector",
        hint: "Markdown · MCP · Search API",
        run: () => {
          onSwitchToAgent();
          onClose();
        },
      },
      {
        id: "goto-projects",
        label: "Jump to (02) Work / Selected Systems",
        hint: "#work",
        run: () => {
          onNavigateSection("work");
          onClose();
        },
      },
      {
        id: "goto-experience",
        label: "Jump to (03) Experience",
        hint: "#experience",
        run: () => {
          onNavigateSection("experience");
          onClose();
        },
      },
      {
        id: "goto-stack",
        label: "Jump to (04) Stack",
        hint: "#stack",
        run: () => {
          onNavigateSection("stack");
          onClose();
        },
      },
      {
        id: "open-llms",
        label: "Open /llms.txt",
        hint: "LLM navigation index",
        run: () => {
          window.open("/llms.txt", "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "open-resume",
        label: "Download Resume.pdf",
        hint: profile.identity.resumePath,
        run: () => {
          window.open(profile.identity.resumePath, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
    ],
    [onClose, onNavigateSection, onSwitchToAgent, profile.identity.resumePath]
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickActions;
    return quickActions.filter(
      (action) =>
        action.label.toLowerCase().includes(q) ||
        action.hint.toLowerCase().includes(q)
    );
  }, [query, quickActions]);

  const combinedEntries = useMemo(() => {
    const entries: Array<
      | { kind: "result"; item: SearchResultItem }
      | { kind: "action"; action: QuickAction }
    > = [];

    for (const item of searchResponse.results) {
      entries.push({ kind: "result", item });
    }
    for (const action of filteredActions) {
      entries.push({ kind: "action", action });
    }
    return entries;
  }, [searchResponse.results, filteredActions]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeEntry = (entry: (typeof combinedEntries)[number]) => {
    if (entry.kind === "action") {
      entry.action.run();
      return;
    }

    const { item } = entry;
    if (item.type === "project") {
      const match = profile.projects.find((p) => p.slug === item.id);
      if (match) {
        onSelectProject(match);
        onClose();
        return;
      }
      router.push(`/projects/${item.id}`);
      onClose();
      return;
    }

    if (item.type === "experience") {
      onNavigateSection("experience");
      onClose();
      return;
    }

    onNavigateSection("stack");
    onClose();
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          combinedEntries.length ? (prev + 1) % combinedEntries.length : 0
        );
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          combinedEntries.length
            ? (prev - 1 + combinedEntries.length) % combinedEntries.length
            : 0
        );
        return;
      }
      if (event.key === "Enter" && combinedEntries[activeIndex]) {
        event.preventDefault();
        executeEntry(combinedEntries[activeIndex]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (!open) return null;

  const renderIcon = (type: SearchResultItem["type"]) => {
    switch (type) {
      case "project":
        return <Cpu className="h-3.5 w-3.5 text-[#10B981]" />;
      case "experience":
        return <Briefcase className="h-3.5 w-3.5 text-[#10B981]" />;
      case "skill":
        return <Code2 className="h-3.5 w-3.5 text-[#10B981]" />;
      case "education":
        return <GraduationCap className="h-3.5 w-3.5 text-[#10B981]" />;
      case "achievement":
        return <Trophy className="h-3.5 w-3.5 text-[#10B981]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search portfolio and commands"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="terminal-card animate-fade-in relative z-10 flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#27272A] bg-[#0C0C0E]">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[#27272A] bg-[#111113] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#10B981]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, skills (YOLO, RAG, FastAPI), experience, or commands..."
            className="w-full bg-transparent font-mono text-sm text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none"
            aria-label="Search portfolio"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="rounded p-1 text-[#71717A] hover:text-[#FAFAFA]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-2">
          {combinedEntries.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-xs text-[#71717A]">
              No matches for &ldquo;{query}&rdquo;. Try{" "}
              <button
                type="button"
                onClick={() => setQuery("RAG")}
                className="text-[#10B981] hover:underline"
              >
                RAG
              </button>
              ,{" "}
              <button
                type="button"
                onClick={() => setQuery("YOLO")}
                className="text-[#10B981] hover:underline"
              >
                YOLO
              </button>
              , or{" "}
              <button
                type="button"
                onClick={() => setQuery("FastAPI")}
                className="text-[#10B981] hover:underline"
              >
                FastAPI
              </button>
              .
            </div>
          ) : (
            <div className="space-y-1">
              {searchResponse.results.length > 0 ? (
                <div className="px-2.5 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                  {query.trim()
                    ? `Matches (${searchResponse.total}) · Same index as /api/search`
                    : "Deployed Systems"}
                </div>
              ) : null}

              {combinedEntries.map((entry, idx) => {
                const isSelected = idx === activeIndex;

                if (entry.kind === "result") {
                  const { item } = entry;
                  return (
                    <div
                      key={`res-${item.type}-${item.id}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={`flex items-start justify-between gap-3 rounded px-3 py-2.5 transition-colors ${
                        isSelected
                          ? "bg-[#18181B] text-[#FAFAFA]"
                          : "text-[#D4D4D8] hover:bg-[#141417]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => executeEntry(entry)}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        <span className="mt-0.5 shrink-0">
                          {renderIcon(item.type)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-mono text-xs font-semibold text-[#FAFAFA]">
                              {item.title}
                            </span>
                            <span className="shrink-0 rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.2 font-mono text-[10px] text-[#71717A]">
                              {item.type}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
                            {item.snippet}
                          </p>
                        </div>
                      </button>

                      {item.type === "project" ? (
                        <button
                          type="button"
                          onClick={() => {
                            router.push(`/projects/${item.id}`);
                            onClose();
                          }}
                          className="shrink-0 rounded border border-[#27272A] bg-[#09090B] px-2 py-1 font-mono text-[10px] text-[#A1A1AA] hover:border-[#10B981]/50 hover:text-[#10B981]"
                          title="Open full project page"
                        >
                          Spec ↗
                        </button>
                      ) : (
                        <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#52525B]" />
                      )}
                    </div>
                  );
                }

                const showActionsHeading =
                  idx === searchResponse.results.length;

                return (
                  <div key={`act-${entry.action.id}`}>
                    {showActionsHeading ? (
                      <div className="mt-2 border-t border-[#27272A] px-2.5 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                        Quick Navigation &amp; Commands
                      </div>
                    ) : null}
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeEntry(entry)}
                      className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? "bg-[#18181B] text-[#FAFAFA]"
                          : "text-[#A1A1AA] hover:bg-[#141417]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 font-mono text-xs">
                        <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
                        <span>{entry.action.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#71717A]">
                        {entry.action.hint}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272A] bg-[#111113] px-4 py-2 font-mono text-[10px] text-[#71717A]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <a
            href={`/api/search?q=${encodeURIComponent(query || "ai")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#A1A1AA] hover:text-[#10B981]"
          >
            <FileText className="h-3 w-3" />
            <span>JSON API: /api/search</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
