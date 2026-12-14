"use client";

import { useState } from "react";
import type { ProfileData, ProjectItem } from "@/data/profile";
import { TopBar, type ViewMode } from "@/components/TopBar";
import { HumanView } from "@/components/HumanView";
import { AgentView } from "@/components/AgentView";
import { ProjectDrawer } from "@/components/ProjectDrawer";

interface PortfolioShellProps {
  profile: ProfileData;
  siteUrl: string;
  markdown: string;
  tokenCount: number;
}

export function PortfolioShell({
  profile,
  siteUrl,
  markdown,
  tokenCount,
}: PortfolioShellProps) {
  const [mode, setMode] = useState<ViewMode>("human");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const handleSelectProjectBySlug = (slug: string) => {
    const match = profile.projects.find((project) => project.slug === slug);
    if (match) {
      setSelectedProject(match);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col">
      <TopBar
        handle={profile.identity.handle}
        statusBanner={profile.identity.statusBanner}
        resumePath={profile.identity.resumePath}
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          if (nextMode === "agent") {
            setSelectedProject(null);
          }
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      />

      <main className="flex-1">
        {mode === "human" ? (
          <HumanView
            profile={profile}
            siteUrl={siteUrl}
            onSelectProject={setSelectedProject}
            onSelectProjectBySlug={handleSelectProjectBySlug}
            onSwitchToAgent={() => {
              setMode("agent");
              if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          />
        ) : (
          <AgentView markdown={markdown} tokenCount={tokenCount} />
        )}
      </main>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
