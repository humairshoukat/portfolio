"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { TopBar, type ViewMode } from "@/components/TopBar";
import { HumanView } from "@/components/HumanView";
import { AgentView } from "@/components/AgentView";
import { ProjectDrawer } from "@/components/ProjectDrawer";
import { CommandPalette } from "@/components/CommandPalette";
import { ScrollProgress } from "@/components/ScrollProgress";

interface PortfolioShellProps {
  profile: ProfileData;
  siteUrl: string;
  markdown: string;
  llmsTxt: string;
  profileJsonString: string;
  tokenCount: number;
  llmsTxtTokens: number;
}

export function PortfolioShell({
  profile,
  siteUrl,
  markdown,
  llmsTxt,
  profileJsonString,
  tokenCount,
  llmsTxtTokens,
}: PortfolioShellProps) {
  const [mode, setMode] = useState<ViewMode>("human");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");

  const openSearch = useCallback((initialQuery: string = "") => {
    setPaletteQuery(initialQuery);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteQuery("");
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !paletteOpen
      ) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag !== "input" &&
          tag !== "textarea" &&
          !target?.isContentEditable
        ) {
          event.preventDefault();
          setPaletteQuery("");
          setPaletteOpen(true);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [paletteOpen]);

  const handleNavigateSection = useCallback((sectionId: string) => {
    setMode("human");
    setSelectedProject(null);
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 30);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#ededed]">
      <ScrollProgress />

      <TopBar
        name={profile.identity.name}
        resumePath={profile.identity.resumePath}
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          if (nextMode === "agent") {
            setSelectedProject(null);
          }
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "instant" });
          }
        }}
        onOpenSearch={() => openSearch("")}
        onNavigateSection={handleNavigateSection}
      />

      <main id="main-content" className="flex-1">
        {mode === "human" ? (
          <HumanView
            profile={profile}
            siteUrl={siteUrl}
            tokenCount={tokenCount}
            onSelectProject={setSelectedProject}
            onSwitchToAgent={() => {
              setMode("agent");
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "instant" });
              }
            }}
            onOpenSearch={openSearch}
          />
        ) : (
          <AgentView
            markdown={markdown}
            llmsTxt={llmsTxt}
            profileJsonString={profileJsonString}
            tokenCount={tokenCount}
            llmsTxtTokens={llmsTxtTokens}
          />
        )}
      </main>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CommandPalette
        open={paletteOpen}
        initialQuery={paletteQuery}
        profile={profile}
        siteUrl={siteUrl}
        onClose={() => setPaletteOpen(false)}
        onSelectProject={(project) => {
          setMode("human");
          setSelectedProject(project);
        }}
        onSwitchToAgent={() => {
          setMode("agent");
          setSelectedProject(null);
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        onNavigateSection={handleNavigateSection}
      />
    </div>
  );
}
