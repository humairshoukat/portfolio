"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

interface AgentViewProps {
  markdown: string;
  tokenCount: number;
}

export function AgentView({ markdown, tokenCount }: AgentViewProps) {
  const [copied, setCopied] = useState(false);

  const lines = markdown.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      const area = document.createElement("textarea");
      area.value = markdown;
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

  return (
    <div className="animate-fade-in">
      {/* Sticky Sub-Header */}
      <div className="sticky top-14 z-30 border-b border-[#27272A] bg-[#111113]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] sm:text-xs">
            <span className="rounded border border-[#27272A] bg-[#09090B] px-2 py-1 text-[#FAFAFA]">
              FORMAT: <span className="text-[#10B981]">text/markdown</span>
            </span>
            <span className="rounded border border-[#27272A] bg-[#09090B] px-2 py-1 text-[#A1A1AA]">
              ~{tokenCount.toLocaleString()} tokens
            </span>
            <span className="hidden rounded border border-[#27272A] bg-[#09090B] px-2 py-1 text-[#A1A1AA] md:inline-block">
              SOURCE: /llms-full.txt
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/llms-full.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-[#3F3F46] hover:text-[#FAFAFA] sm:text-xs"
            >
              <span>Raw</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded border border-[#10B981]/50 bg-[#10B981]/15 px-3 py-1.5 font-mono text-[11px] font-medium text-[#10B981] transition-colors hover:bg-[#10B981]/25 sm:text-xs"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied Context</span>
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

      {/* Raw Markdown Viewer */}
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded border border-[#27272A] bg-[#111113]">
          <div className="flex items-center justify-between border-b border-[#27272A] bg-[#0D0D10] px-4 py-2 font-mono text-[11px] text-[#A1A1AA]">
            <span>/llms-full.txt</span>
            <span>{lines.length} lines</span>
          </div>

          <div className="overflow-x-auto p-4 sm:p-6">
            <pre className="font-mono text-xs leading-6 sm:text-[13px]">
              <code>
                {lines.map((line, index) => {
                  let lineClass = "text-[#D4D4D8]";
                  if (line.startsWith("# ")) {
                    lineClass = "font-semibold text-[#FAFAFA]";
                  } else if (line.startsWith("## ") || line.startsWith("### ")) {
                    lineClass = "font-semibold text-[#10B981]";
                  } else if (line.startsWith("```")) {
                    lineClass = "text-[#71717A]";
                  } else if (line.startsWith("*") && line.endsWith("*")) {
                    lineClass = "text-[#A1A1AA]";
                  }

                  return (
                    <div key={index} className="flex">
                      <span
                        aria-hidden="true"
                        className="mr-5 w-8 shrink-0 select-none text-right text-[#52525B]"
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
