"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Play, Search, Terminal } from "lucide-react";

type AgentTab = "llms" | "json" | "playground";

interface AgentViewProps {
  llmsTxt: string;
  profileJsonString: string;
  tokenCount: number;
}

const MCP_PRESETS = [
  {
    id: "tools-list",
    label: "tools/list",
    payload: { jsonrpc: "2.0", id: 1, method: "tools/list" },
  },
  {
    id: "search-yolo",
    label: 'search_portfolio("YOLO")',
    payload: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "search_portfolio", arguments: { query: "YOLO" } },
    },
  },
  {
    id: "project-orion",
    label: 'get_project_details("orion-ai")',
    payload: {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "get_project_details", arguments: { slug: "orion-ai" } },
    },
  },
  {
    id: "resources-list",
    label: "resources/list",
    payload: { jsonrpc: "2.0", id: 4, method: "resources/list" },
  },
  {
    id: "prompts-list",
    label: "prompts/list",
    payload: { jsonrpc: "2.0", id: 5, method: "prompts/list" },
  },
] as const;

export function AgentView({
  llmsTxt,
  profileJsonString,
  tokenCount,
}: AgentViewProps) {
  const [activeTab, setActiveTab] = useState<AgentTab>("llms");
  const [copied, setCopied] = useState(false);

  // Live Playground state
  const [searchQuery, setSearchQuery] = useState("RAG");
  const [playgroundLabel, setPlaygroundLabel] = useState(
    'POST /api/mcp · tools/call -> search_portfolio("YOLO")'
  );
  const [playgroundOutput, setPlaygroundOutput] = useState<string>(
    "Click any MCP preset or run a live Search API query above to inspect real JSON responses from this server."
  );
  const [isLoading, setIsLoading] = useState(false);

  const activeContent =
    activeTab === "llms"
      ? llmsTxt
      : activeTab === "json"
        ? profileJsonString
        : playgroundOutput;

  const activeMeta =
    activeTab === "llms"
      ? {
          format: "text/markdown",
          source: "/llms.txt",
          tokens: tokenCount,
          rawHref: "/llms.txt",
        }
      : activeTab === "json"
        ? {
            format: "application/json",
            source: "/api/profile.json",
            tokens: Math.ceil(profileJsonString.length / 4),
            rawHref: "/api/profile.json",
          }
        : {
            format: "application/json",
            source: "/api/mcp + /api/search",
            tokens: null,
            rawHref: "/.well-known/mcp/server-card.json",
          };

  const lines = activeContent.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
    } catch {
      const area = document.createElement("textarea");
      area.value = activeContent;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const runMcpPreset = async (preset: (typeof MCP_PRESETS)[number]) => {
    setIsLoading(true);
    setPlaygroundLabel(`POST /api/mcp · ${preset.label}`);
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preset.payload),
      });
      const json = await res.json();
      setPlaygroundOutput(JSON.stringify(json, null, 2));
    } catch (error) {
      setPlaygroundOutput(JSON.stringify({ error: String(error) }, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  const runLiveSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    const q = searchQuery.trim();
    setPlaygroundLabel(`GET /api/search?q=${encodeURIComponent(q)}`);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      setPlaygroundOutput(JSON.stringify(json, null, 2));
    } catch (error) {
      setPlaygroundOutput(JSON.stringify({ error: String(error) }, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Sticky Sub-Header */}
      <div className="sticky top-16 z-30 border-b border-white/[0.08] bg-[#121212]/90 backdrop-blur-md">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] sm:text-xs">
            {(
              [
                { id: "llms", label: "llms.txt" },
                { id: "json", label: "profile.json" },
                { id: "playground", label: "Live MCP & Search" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCopied(false);
                }}
                className={`rounded border px-2.5 py-1 transition-colors ${
                  activeTab === tab.id
                    ? "border-[#34d399]/50 bg-[#34d399]/15 font-medium text-[#34d399]"
                    : "border-white/[0.12] bg-[#0a0a0a] text-[#8f8f8f] hover:border-white/[0.25] hover:text-[#ededed]"
                }`}
              >
                {tab.label}
              </button>
            ))}

            {activeMeta.tokens !== null ? (
              <span className="hidden rounded border border-white/[0.12] bg-[#0a0a0a] px-2 py-1 text-[#8f8f8f] md:inline-block">
                ~{activeMeta.tokens.toLocaleString()} tokens
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={activeMeta.rawHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-white/[0.12] bg-[#0a0a0a] px-2.5 py-1.5 font-mono text-[11px] text-[#8f8f8f] transition-colors hover:border-white/[0.25] hover:text-[#ededed] sm:text-xs"
            >
              <span>Raw</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded border border-[#34d399]/50 bg-[#34d399]/15 px-3 py-1.5 font-mono text-[11px] font-medium text-[#34d399] transition-colors hover:bg-[#34d399]/25 sm:text-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Context for LLM</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Inspector Body */}
      <div className="container-x py-8">
        {activeTab === "playground" ? (
          <div className="mb-4 space-y-4 rounded-[14px] border border-white/[0.08] bg-[#121212] p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#34d399]">
                  <Search className="h-3.5 w-3.5" />
                  <span>Test GET /api/search</span>
                </p>
                <form onSubmit={runLiveSearch} className="flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. YOLO, RAG, FastAPI, healthtech..."
                    className="flex-1 rounded-lg border border-white/[0.12] bg-[#0a0a0a] px-3 py-1.5 font-mono text-xs text-[#ededed] placeholder:text-[#8f8f8f] focus:border-[#34d399] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#34d399]/50 bg-[#34d399]/15 px-3 py-1.5 font-mono text-xs font-medium text-[#34d399] hover:bg-[#34d399]/25 disabled:opacity-50"
                  >
                    <Play className="h-3 w-3" />
                    <span>Query</span>
                  </button>
                </form>
              </div>

              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs text-[#34d399]">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Test POST /api/mcp (JSON-RPC 2.0)</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {MCP_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => void runMcpPreset(preset)}
                      className="rounded-lg border border-white/[0.12] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[11px] text-[#8f8f8f] transition-colors hover:border-[#34d399]/50 hover:text-[#34d399] disabled:opacity-50"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e0e10] px-4 py-2.5 font-mono text-[11px] text-[#8f8f8f]">
            <span>
              {activeTab === "playground" ? playgroundLabel : activeMeta.source}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[#34d399]">{activeMeta.format}</span>
              <span>{isLoading ? "loading..." : `${lines.length} lines`}</span>
            </div>
          </div>

          <div className="overflow-x-auto p-4 sm:p-6">
            <pre className="font-mono text-xs leading-6 sm:text-[13px]">
              <code>
                {lines.map((line, index) => {
                  let lineClass = "text-[#d4d4d8]";
                  if (activeTab === "llms") {
                    if (line.startsWith("# ")) {
                      lineClass = "font-semibold text-[#ededed]";
                    } else if (
                      line.startsWith("## ") ||
                      line.startsWith("### ")
                    ) {
                      lineClass = "font-semibold text-[#34d399]";
                    } else if (line.startsWith("```")) {
                      lineClass = "text-[#71717a]";
                    } else if (line.startsWith("*") && line.endsWith("*")) {
                      lineClass = "text-[#8f8f8f]";
                    }
                  }

                  return (
                    <div key={index} className="flex">
                      <span
                        aria-hidden="true"
                        className="mr-5 w-8 shrink-0 select-none text-right text-[#52525b]"
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`whitespace-pre-wrap break-words ${lineClass}`}
                      >
                        {line || " "}
                      </span>
                    </div>
                  );
                })}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
