import { getSiteUrl, profile } from "@/data/profile";
import { estimateTokens, formatLlmsFull } from "@/lib/formatters";
import { PortfolioShell } from "@/components/PortfolioShell";

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const markdown = formatLlmsFull(siteUrl, profile);
  const tokenCount = estimateTokens(markdown);

  return (
    <PortfolioShell
      profile={profile}
      siteUrl={siteUrl}
      markdown={markdown}
      tokenCount={tokenCount}
    />
  );
}
