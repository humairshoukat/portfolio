import { getSiteUrl, profile } from "@/data/profile";
import {
  estimateTokens,
  formatLlmsFull,
  formatLlmsTxt,
  formatProfileJson,
} from "@/lib/formatters";
import { PortfolioShell } from "@/components/PortfolioShell";

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const markdown = formatLlmsFull(siteUrl, profile);
  const llmsTxt = formatLlmsTxt(siteUrl, profile);
  const profileJsonString = JSON.stringify(
    formatProfileJson(siteUrl, profile),
    null,
    2
  );
  const tokenCount = estimateTokens(markdown);
  const llmsTxtTokens = estimateTokens(llmsTxt);

  return (
    <PortfolioShell
      profile={profile}
      siteUrl={siteUrl}
      markdown={markdown}
      llmsTxt={llmsTxt}
      profileJsonString={profileJsonString}
      tokenCount={tokenCount}
      llmsTxtTokens={llmsTxtTokens}
    />
  );
}
