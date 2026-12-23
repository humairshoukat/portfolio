"use client";

import { useCallback, useState } from "react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { TopBar, type ViewMode } from "@/components/TopBar";
import { HumanView } from "@/components/HumanView";
import { AgentView } from "@/components/AgentView";
import { ProjectDrawer } from "@/components/ProjectDrawer";
import { ScrollProgress } from "@/components/ScrollProgress";

interface PortfolioShellProps {
  profile: ProfileData;
  markdown: string;
  llmsTxt: string;
  profileJsonString: string;
  tokenCount: number;
  llmsTxtTokens: number;
}

export function PortfolioShell({
  profile,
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
        onNavigateSection={handleNavigateSection}
      />

      <main id="main-content" className="flex-1">
        {mode === "human" ? (
          <HumanView
            profile={profile}
            tokenCount={tokenCount}
            onSelectProject={setSelectedProject}
            onSwitchToAgent={() => {
              setMode("agent");
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "instant" });
              }
            }}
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
    </div>
  );
}
