"use client";

import { Search } from "lucide-react";

export type ViewMode = "human" | "agent";

interface TopBarProps {
  name: string;
  resumePath: string;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  onOpenSearch: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "connect", label: "Agents" },
] as const;

export function TopBar({
  name,
  resumePath,
  mode,
  onModeChange,
  onOpenSearch,
  onNavigateSection,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#0a0a0a]/80 backdrop-blur-md">
      <div className="container-x flex h-full items-center justify-between gap-4">
        {/* Left: Minimal Terminal Mark + Name */}
        <button
          type="button"
          onClick={() => {
            if (mode === "agent") {
              onModeChange("human");
            }
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="group inline-flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
          aria-label="Scroll to top"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#27272A] bg-[#09090B] transition-colors group-hover:border-[#34d399]/60"
          >
            <svg
              viewBox="0 0 32 32"
              width="24"
              height="24"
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
          <span className="whitespace-nowrap text-[14px] font-medium tracking-tight text-[#ededed]">
            {name}
          </span>
        </button>

        {/* Right: Clean Links + Divider + Search + Human/Agent + Solid Resume */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateSection(item.id);
                }}
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[14px] font-medium text-[#8f8f8f] transition-colors hover:bg-[#121212] hover:text-[#ededed]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-white/[0.1] md:inline-block"
          />

          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-white/[0.14] bg-[#121212] px-2.5 text-xs text-[#8f8f8f] transition-colors hover:border-white/[0.28] hover:text-[#ededed]"
            aria-label="Search portfolio (Command+K)"
            title="Search portfolio (⌘K or /)"
          >
            <Search className="h-3.5 w-3.5 text-[#34d399]" />
            <kbd className="hidden font-mono text-[11px] text-[#8f8f8f] sm:inline">
              ⌘K
            </kbd>
          </button>

          <div
            role="tablist"
            aria-label="Portfolio view mode"
            className="inline-flex h-9 items-center rounded-[10px] border border-white/[0.14] bg-[#121212] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "human"}
              onClick={() => onModeChange("human")}
              className={`h-full rounded-[7px] px-2.5 transition-colors ${
                mode === "human"
                  ? "bg-[#1f1f1f] font-medium text-[#ededed]"
                  : "text-[#8f8f8f] hover:text-[#ededed]"
              }`}
            >
              Human
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "agent"}
              onClick={() => onModeChange("agent")}
              className={`h-full rounded-[7px] px-2.5 transition-colors ${
                mode === "agent"
                  ? "bg-[#34d399]/15 font-medium text-[#34d399]"
                  : "text-[#8f8f8f] hover:text-[#ededed]"
              }`}
            >
              Agent
            </button>
          </div>

          <a
            href={resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-[10px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
