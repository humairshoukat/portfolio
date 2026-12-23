import { getSiteUrl, profile } from "@/data/profile";
import {
  estimateTokens,
  formatLlmsTxt,
  formatProfileJson,
} from "@/lib/formatters";
import { PortfolioShell } from "@/components/PortfolioShell";

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const llmsTxt = formatLlmsTxt(siteUrl, profile);
  const profileJsonString = JSON.stringify(
    formatProfileJson(siteUrl, profile),
    null,
    2
  );
  const tokenCount = estimateTokens(llmsTxt);

  return (
    <PortfolioShell
      profile={profile}
      llmsTxt={llmsTxt}
      profileJsonString={profileJsonString}
      tokenCount={tokenCount}
    />
  );
}
