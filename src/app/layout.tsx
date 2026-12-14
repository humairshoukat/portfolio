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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.identity.name} — ${profile.identity.headline}`,
  description: profile.identity.summary,
  keywords: [
    "Humair Shoukat",
    "Full-Stack Engineer",
    "Applied AI Engineer",
    "LLM Pipelines",
    "AI Agents",
    "MCP",
    "Python",
    "TypeScript",
    "Next.js",
    "FastAPI",
  ],
  authors: [{ name: profile.identity.name, url: siteUrl }],
  openGraph: {
    title: `${profile.identity.name} — ${profile.identity.headline}`,
    description: profile.identity.summary,
    url: siteUrl,
    siteName: `${profile.identity.name} Portfolio`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.identity.name} — ${profile.identity.headline}`,
    description: profile.identity.summary,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializedJsonLd }}
        />
      </head>
      <body className="min-h-screen bg-[#09090B] text-[#FAFAFA] antialiased">
        {children}
      </body>
    </html>
  );
}
