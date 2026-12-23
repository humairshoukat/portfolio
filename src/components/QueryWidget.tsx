"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { searchPortfolio } from "@/lib/search";

interface QueryWidgetProps {
  profile: ProfileData;
  siteUrl: string;
  onSelectProject: (project: ProjectItem) => void;
}

const PRESET_PROMPTS = [
  {
    id: "summary",
    label: "What does he build?",
    query: "",
    source: "profile.ts#summary",
  },
  {
    id: "ai-agents",
    label: "AI Agents & RAG",
    query: "RAG",
    source: "/api/search?q=RAG",
  },
  {
    id: "vision",
    label: "YOLO & Vision",
    query: "YOLO",
    source: "/api/search?q=YOLO",
  },
  {
    id: "backend",
    label: "FastAPI & Cloud",
    query: "FastAPI",
    source: "/api/search?q=FastAPI",
  },
] as const;

export function QueryWidget({
  profile,
  siteUrl,
  onSelectProject,
}: QueryWidgetProps) {
  const [activePreset, setActivePreset] = useState<string>("summary");
  const [submittedQuery, setSubmittedQuery] = useState<string>("");
  const [displayPrompt, setDisplayPrompt] = useState<string>(
    "What does he build?"
  );
  const [inputValue, setInputValue] = useState<string>("");

  const searchResult = useMemo(() => {
    if (!submittedQuery.trim()) return null;
    return searchPortfolio(submittedQuery, {
      siteUrl,
      data: profile,
      limit: 4,
    });
  }, [submittedQuery, siteUrl, profile]);

  const handlePresetClick = (preset: (typeof PRESET_PROMPTS)[number]) => {
    setActivePreset(preset.id);
    setDisplayPrompt(preset.label);
    setSubmittedQuery(preset.query);
    setInputValue("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setActivePreset("");
    setDisplayPrompt(trimmed);
    setSubmittedQuery(trimmed);
  };

  const sourceHref = submittedQuery
    ? `/api/search?q=${encodeURIComponent(submittedQuery)}`
    : "/api/profile.json";
  const sourceLabel = submittedQuery
    ? `/api/search?q=${submittedQuery}`
    : "/api/profile.json#summary";

  return (
    <div className="rounded-[14px] border border-white/[0.08] bg-[#121212] p-5 sm:p-6">
      {/* Terminal Prompt Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px]">
        <p className="text-[#8f8f8f]">
          <span className="mr-2 text-[#34d399]">&gt;</span>
          <span className="text-[#ededed]">{displayPrompt}</span>
        </p>
        <a
          href={sourceHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded bg-[#34d399]/12 px-2 py-0.5 font-mono text-[11px] text-[#34d399] transition-colors hover:bg-[#34d399]/20"
        >
          <span>source: {sourceLabel}</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>

      {/* Verified Answer Body */}
      <div className="mt-4 min-h-[96px]">
        {!searchResult ? (
          <p className="text-[15px] leading-relaxed text-[#ededed]/90">
            {profile.identity.summary}
          </p>
        ) : searchResult.results.length === 0 ? (
          <p className="text-[15px] leading-relaxed text-[#8f8f8f]">
            No exact match in the verified portfolio index for &ldquo;
            <span className="text-[#ededed]">{searchResult.query}</span>&rdquo;.
            Try searching a technology (
            <span className="font-mono text-xs text-[#34d399]">Python</span>,{" "}
            <span className="font-mono text-xs text-[#34d399]">YOLO</span>,{" "}
            <span className="font-mono text-xs text-[#34d399]">RAG</span>,{" "}
            <span className="font-mono text-xs text-[#34d399]">FastAPI</span>)
            or a system name.
          </p>
        ) : (
          <div className="space-y-3">
            <p className="font-mono text-xs text-[#8f8f8f]">
              Found {searchResult.total} verified{" "}
              {searchResult.total === 1 ? "match" : "matches"} across the
              portfolio:
            </p>
            <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {searchResult.results.map((item) => {
                const matchedProject =
                  item.type === "project"
                    ? profile.projects.find((p) => p.slug === item.id)
                    : undefined;

                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#ededed]">
                          {item.title}
                        </span>
                        <span className="rounded-full border border-white/[0.1] px-2 py-0.5 font-mono text-[10px] text-[#8f8f8f]">
                          {item.type}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#8f8f8f]">
                        {item.snippet}
                      </p>
                    </div>

                    {matchedProject ? (
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                        <button
                          type="button"
                          onClick={() => onSelectProject(matchedProject)}
                          className="text-[#8f8f8f] hover:text-[#ededed]"
                        >
                          Quick view
                        </button>
                        <span className="text-white/15">/</span>
                        <Link
                          href={`/projects/${matchedProject.slug}`}
                          className="text-[#34d399] hover:underline"
                        >
                          Spec →
                        </Link>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Suggestion Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        {PRESET_PROMPTS.map((preset) => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#ededed] text-[#0a0a0a]"
                  : "border border-white/[0.12] bg-transparent text-[#8f8f8f] hover:border-white/[0.25] hover:text-[#ededed]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Live Query Input */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-4"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search skills, systems, or experience (e.g. Redis, Orion, Upwork)..."
          className="h-11 flex-1 rounded-[10px] border border-white/[0.1] bg-[#0a0a0a] px-3.5 text-sm text-[#ededed] placeholder:text-[#8f8f8f] transition-shadow focus:border-[#34d399] focus:outline-none focus:ring-2 focus:ring-[#34d399]/30"
          aria-label="Search portfolio knowledge base"
        />
        <button
          type="submit"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#ededed] text-[#0a0a0a] transition-opacity hover:opacity-90"
          aria-label="Run portfolio search"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
