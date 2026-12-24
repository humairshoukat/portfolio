"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export type ViewMode = "human" | "agent";

interface TopBarProps {
  name: string;
  resumePath: string;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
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
  onNavigateSection,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0a0a0a]/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        {/* Left: Tab Favicon SVG Logo + Name */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            if (mode === "agent") {
              onModeChange("human");
            }
            if (typeof window !== "undefined") {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="group inline-flex min-w-0 shrink items-center gap-2.5 text-left focus:outline-none"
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
          <span className="truncate text-[14px] font-medium tracking-tight text-[#ededed]">
            {name}
          </span>
        </button>

        {/* Right: Clean Links + Divider + Human/Agent + Solid Resume + Mobile Menu */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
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

          <div
            role="tablist"
            aria-label="Portfolio view mode"
            className="inline-flex h-9 items-center rounded-[10px] border border-white/[0.14] bg-[#121212] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "human"}
              onClick={() => {
                setMobileMenuOpen(false);
                onModeChange("human");
              }}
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
              onClick={() => {
                setMobileMenuOpen(false);
                onModeChange("agent");
              }}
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
            className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-[10px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-90 sm:inline-flex"
          >
            Resume
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/[0.14] bg-[#121212] text-[#ededed] transition-colors hover:border-white/[0.28] md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Lightweight Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="animate-fade-in border-t border-white/[0.08] bg-[#0a0a0a] md:hidden"
        >
          <div className="container-x flex flex-col divide-y divide-white/[0.06] py-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateSection(item.id);
                }}
                className="py-3 text-[15px] font-medium text-[#ededed] transition-colors hover:text-[#34d399]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 font-mono text-xs text-[#8f8f8f] transition-colors hover:text-[#34d399]"
            >
              API &amp; Agent Docs (/docs)
            </Link>
            <div className="py-3 sm:hidden">
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary h-10 w-full text-xs"
              >
                View Resume PDF
              </a>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
