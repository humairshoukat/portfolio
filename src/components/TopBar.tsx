"use client";

import { FileDown } from "lucide-react";

export type ViewMode = "human" | "agent";

interface TopBarProps {
  handle: string;
  statusBanner: string;
  resumePath: string;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function TopBar({
  handle,
  statusBanner,
  resumePath,
  mode,
  onModeChange,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="shrink-0 font-mono text-sm font-semibold tracking-tight text-[#FAFAFA] transition-colors hover:text-[#10B981] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#10B981]"
            aria-label="Scroll to top"
          >
            {handle}
          </button>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-[#27272A] md:inline-block"
          />

          <div className="hidden items-center gap-2 md:flex">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
            </span>
            <span className="truncate font-mono text-[11px] tracking-wider text-[#A1A1AA]">
              {statusBanner}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div
            role="tablist"
            aria-label="Portfolio view mode"
            className="inline-flex items-center rounded border border-[#27272A] bg-[#111113] p-0.5 font-mono text-[11px] sm:text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "human"}
              onClick={() => onModeChange("human")}
              className={`rounded-sm px-2 py-1 transition-colors sm:px-2.5 ${
                mode === "human"
                  ? "border border-[#10B981]/40 bg-[#10B981]/15 font-medium text-[#10B981]"
                  : "border border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              [ HUMAN ]
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "agent"}
              onClick={() => onModeChange("agent")}
              className={`rounded-sm px-2 py-1 transition-colors sm:px-2.5 ${
                mode === "agent"
                  ? "border border-[#10B981]/40 bg-[#10B981]/15 font-medium text-[#10B981]"
                  : "border border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              [ AGENT ]
            </button>
          </div>

          <a
            href={resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-[#27272A] bg-[#111113] px-2.5 py-1.5 font-mono text-[11px] text-[#FAFAFA] transition-colors hover:border-[#3F3F46] hover:text-[#10B981] sm:text-xs"
            title="Open Resume PDF"
          >
            <FileDown className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="hidden xs:inline sm:inline">Resume.pdf</span>
          </a>
        </div>
      </div>
    </header>
  );
}
