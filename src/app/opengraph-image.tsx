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

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#09090B",
          color: "#FAFAFA",
          padding: "56px 64px",
          border: "2px solid #27272A",
          fontFamily: "monospace",
        }}
      >
        {/* Top HUD Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #27272A",
            paddingBottom: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "#111113",
                border: "1px solid #27272A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 10L15 16L8 22"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="17"
                  y1="22"
                  x2="24"
                  y2="22"
                  stroke="#FAFAFA"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span style={{ fontSize: 24, fontWeight: 700, color: "#FAFAFA" }}>
              {profile.identity.handle}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 16px",
              borderRadius: 6,
              background: "#111113",
              border: "1px solid #27272A",
              fontSize: 18,
              color: "#10B981",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 9999,
                background: "#10B981",
              }}
            />
            <span>{profile.identity.statusBanner}</span>
          </div>
        </div>

        {/* Center Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#FAFAFA",
              lineHeight: 1.05,
            }}
          >
            {profile.identity.name}
          </div>
          <div style={{ fontSize: 30, color: "#10B981" }}>
            {profile.identity.headline}
          </div>
          <div
            style={{
              fontSize: 22,
              color: "#A1A1AA",
              lineHeight: 1.45,
              maxWidth: 980,
            }}
          >
            {profile.identity.heroPitch}
          </div>
        </div>

        {/* Bottom Agent Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 24px",
            borderRadius: 8,
            background: "#111113",
            border: "1px solid #27272A",
            fontSize: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ color: "#10B981" }}>&gt;_</span>
            <span style={{ color: "#FAFAFA" }}>
              {siteUrl.replace(/^https?:\/\//, "")}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#A1A1AA", fontSize: 18 }}>
            <span>/llms.txt</span>
            <span>/api/mcp</span>
            <span style={{ color: "#10B981" }}>[ HUMAN | AGENT ]</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
