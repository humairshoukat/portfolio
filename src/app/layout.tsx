import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl, profile } from "@/data/profile";
import { formatJsonLd } from "@/lib/formatters";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = getSiteUrl();
const portfolioDescription =
  "Minimalist, dark-mode, terminal-inspired developer portfolio, built natively for humans and AI agents / LLMs.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.identity.name} — ${profile.identity.headline}`,
  description: `${portfolioDescription} ${profile.identity.summary}`,
  keywords: [
    "Humair Shoukat",
    "Full-Stack Engineer",
    "Applied AI Engineer",
    "LLM Pipelines",
    "AI Agents",
    "MCP",
    "llms.txt",
    "Python",
    "TypeScript",
    "Next.js",
    "FastAPI",
  ],
  authors: [{ name: profile.identity.name, url: siteUrl }],
  alternates: {
    canonical: siteUrl,
    types: {
      "text/plain": `${siteUrl}/llms.txt`,
      "text/markdown": `${siteUrl}/llms-full.txt`,
      "application/json": `${siteUrl}/api/profile.json`,
    },
  },
  openGraph: {
    title: `${profile.identity.name} — ${profile.identity.headline}`,
    description: portfolioDescription,
    url: siteUrl,
    siteName: `${profile.identity.name} Portfolio`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.identity.name} — ${profile.identity.headline}`,
    description: portfolioDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = formatJsonLd(siteUrl);
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="LLM Index"
        />
        <link
          rel="alternate"
          type="text/markdown"
          href="/llms-full.txt"
          title="Full Markdown Profile"
        />
        <link
          rel="alternate"
          type="application/json"
          href="/api/profile.json"
          title="Structured JSON Profile"
        />
        <link
          rel="api-catalog"
          type="application/linkset+json"
          href="/.well-known/api-catalog"
          title="API Catalog"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializedJsonLd }}
        />
      </head>
      <body className="min-h-screen bg-[#0a0a0a] text-[#ededed] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border focus:border-[#34d399] focus:bg-[#0a0a0a] focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-[#34d399]"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
