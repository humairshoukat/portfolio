import { ImageResponse } from "next/og";
import { getSiteUrl, profile } from "@/data/profile";

export const alt = `${profile.identity.name} — ${profile.identity.headline}`;

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  const siteUrl = getSiteUrl();
  const displayHost = siteUrl.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          color: "#ededed",
          padding: "56px 68px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Minimal Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            paddingBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "#09090B",
                border: "1.5px solid #27272A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 32 32"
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
            </div>
            <span
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: "#ededed",
                letterSpacing: "-0.02em",
              }}
            >
              {profile.identity.name}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "monospace",
              fontSize: 18,
              color: "#8f8f8f",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 9999,
                background: "#34d399",
              }}
            />
            <span style={{ color: "#34d399" }}>{profile.identity.location}</span>
            <span>·</span>
            <span>{profile.identity.availability}</span>
          </div>
        </div>

        {/* Center Editorial Display Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: "-0.04em",
              color: "#ededed",
              lineHeight: 1.08,
            }}
          >
            <span>Full-stack &amp; AI engineer building LLM systems that actually </span>
            <span
              style={{
                background: "#34d399",
                color: "#0a0a0a",
                padding: "2px 16px 6px",
                borderRadius: 10,
                marginLeft: 12,
              }}
            >
              ship
            </span>
          </div>

          <div
            style={{
              fontSize: 22,
              color: "#8f8f8f",
              lineHeight: 1.45,
              maxWidth: 960,
            }}
          >
            Minimalist, dark-mode, terminal-inspired developer portfolio — built
            natively for humans and AI agents / LLMs.
          </div>
        </div>

        {/* Bottom Agent Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 24px",
            borderRadius: 12,
            background: "#121212",
            border: "1px solid rgba(255,255,255,0.1)",
            fontFamily: "monospace",
            fontSize: 19,
          }}
        >
          <span style={{ color: "#ededed" }}>{displayHost}</span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              color: "#8f8f8f",
              fontSize: 17,
            }}
          >
            <span>/llms.txt</span>
            <span>/openapi.json</span>
            <span>/api/mcp</span>
            <span style={{ color: "#34d399" }}>Human | Agent</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
