# SPEC.md — Agent-Native Futuristic Developer Portfolio

## 1. Project Overview
Build a minimalist, futuristic, terminal-inspired developer portfolio for **Humair Shoukat** (Full-Stack & Applied AI Engineer).

The site must be **native-first for both humans and AI agents**:
- **Humans** get a crisp, scannable, dark-mode HUD web interface (100% clickable, zero gimmicks).
- **CLI users (`curl`)** get an ANSI-colored terminal resume directly in their shell.
- **AI Agents & LLMs** get clean Markdown (`/llms.txt`, `/llms-full.txt`), structured JSON (`/api/profile.json`), embedded `JSON-LD`, and a read-only **Model Context Protocol (MCP)** endpoint (`/api/mcp`).

**Critical Rule:** Every UI view, Markdown file, CLI output, JSON endpoint, and MCP tool **MUST** pull from a single typed data file (`src/data/profile.ts`) so human and machine representations never drift out of sync.

---

## 2. Source of Truth & Provided Assets
Populate `src/data/profile.ts` strictly from the **attached resume** and the links below. Do not invent metrics, roles, or URLs.

- **Name:** Humair Shoukat
- **LinkedIn:** https://www.linkedin.com/in/humairshoukat/
- **GitHub:** https://github.com/humairshoukat
- **Upwork:** `[ADD_UPWORK_URL_OR_OMIT]`
- **Email:** `humairshoukat@gmail.com`
- **Resume PDF:** Place at `public/Humair_Shoukat_Resume.pdf` (link from the top bar download button).
- **Base URL:** Read from `process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"`.
- **Private / Client Projects:** For projects without a public repo or live URL (e.g., client/NDA work), do not render broken links—mark them as `Private / Production` and display their architecture flow diagram in the project drawer.

---

## 3. Tech Stack
- **Framework:** Next.js (App Router) + TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Fonts:** `Geist Mono` or `JetBrains Mono` (HUD, headers, labels, Agent Mode, diagrams) + `Geist Sans` or `Inter` (readable body copy) via `next/font/google`
- **Deployment Target:** Vercel (Edge Middleware + Serverless Route Handlers)

---

## 4. Architecture & File Structure

```text
├── public/
│   └── Humair_Shoukat_Resume.pdf
├── src/
│   ├── data/
│   │   └── profile.ts              # Single source of truth (typed)
│   ├── lib/
│   │   ├── formatters.ts           # Generates llms.txt, llms-full.txt, ANSI CLI, JSON-LD, token estimate
│   │   └── mcp-handler.ts          # Read-only MCP JSON-RPC 2.0 dispatcher
│   ├── middleware.ts               # Content negotiation (curl & Accept: text/markdown)
│   ├── app/
│   │   ├── layout.tsx              # Fonts, SEO metadata, embedded JSON-LD
│   │   ├── page.tsx                # SSR entry + Dual-Reality shell
│   │   ├── llms.txt/route.ts       # GET /llms.txt
│   │   ├── llms-full.txt/route.ts  # GET /llms-full.txt
│   │   └── api/
│   │       ├── cli/route.ts        # GET /api/cli (ANSI terminal output)
│   │       ├── profile.json/route.ts
│   │       └── mcp/route.ts        # POST /api/mcp (JSON-RPC 2.0)
│   └── components/
│       ├── PortfolioShell.tsx      # Client wrapper managing [HUMAN] / [AGENT] toggle
│       ├── TopBar.tsx              # HUD header + status dot + mode switch + Resume PDF
│       ├── HumanView.tsx           # Scannable portfolio sections
│       ├── AgentView.tsx           # Raw Markdown viewer + token count + copy button
│       └── ProjectDrawer.tsx       # Slide-over modal with full details & ASCII/SVG architecture diagram
```

---

## 5. Functional Requirements

### 5.1 Single Source of Truth (`src/data/profile.ts`)
Define clean TypeScript interfaces and populate them completely from the resume:
- `identity`: name, headline, location, openToWork / availability string, summary, email, social links.
- `experience`: company, role, period, location, highlights (preserving concrete metrics).
- `projects`: slug, title, tagline, category/tags (e.g., `["ai-agents", "computer-vision", "full-stack", "llm-pipeline"]`), key metric, tech stack, optional `liveUrl` / `repoUrl`, `isPrivate` boolean, detailed description, and a clean ASCII architecture diagram (`architectureDiagram: string`).
- `skills`: grouped by category (`Full-Stack`, `AI/ML`, `Databases`, `DevOps`).
- `education` & `achievements`: degree, university, CGPA, dates, Final Year Project (Aghaaz), GDSC Lead, Microsoft Gold Student Ambassador.

### 5.2 Content Negotiation (`src/middleware.ts`)
Configure `matcher: ["/"]` and inspect incoming request headers:
1. **CLI Clients:** If `User-Agent` matches `/curl|wget|httpie|fetch/i`, rewrite the request to `/api/cli`.
2. **AI Agents / Markdown Clients:** If `Accept` includes `text/markdown` or (`text/plain` and does NOT include `text/html`), rewrite the request to `/llms-full.txt`.
3. **Browsers:** Continue normally to the SSR page (`/`).

### 5.3 Agent-Native Endpoints
All endpoints must set appropriate `Content-Type` headers and `Access-Control-Allow-Origin: *`:
- **`GET /llms.txt`** (`text/plain; charset=utf-8`): Concise Markdown index with Humair's summary, core links, and pointers to `/llms-full.txt`, `/api/profile.json`, and `/api/mcp`.
- **`GET /llms-full.txt`** (`text/markdown; charset=utf-8`): Complete, clean Markdown dossier (bio, experience, full project breakdowns + architecture, skills, education, achievements, contact). Zero HTML/CSS noise.
- **`GET /api/profile.json`** (`application/json`): Full structured JSON payload of `profile.ts`.
- **`GET /api/cli`** (`text/plain; charset=utf-8`): Clean, box-drawn, ANSI-colored terminal resume (max 80–90 chars wide so it wraps cleanly in standard terminals).
- **`POST /api/mcp`** (`application/json`): Lightweight, read-only Model Context Protocol (MCP) JSON-RPC 2.0 handler supporting:
  - `initialize` (returns server info & `capabilities: { tools: {} }`)
  - `tools/list` (returns tool schemas)
  - `tools/call` supporting:
    - `get_profile`: returns identity, summary, links, availability.
    - `list_projects`: optional `tag` string parameter to filter projects.
    - `get_project_details`: required `slug` string parameter; returns full project details + architecture diagram.
    - `get_experience`: returns work history.
    - `get_contact`: returns email and social links.
  - Handle `OPTIONS` for CORS preflight.
- **Embedded `JSON-LD`:** Inject valid `Person` and `SoftwareSourceCode` schema into `<head>` in `src/app/layout.tsx`.

### 5.4 Dual-Reality UI (`[ HUMAN ]` ↔ `[ AGENT ]`)
- **SSR First:** Ensure the primary content is present in the initial server-rendered HTML so non-JS crawlers can still read it.
- **TopBar (HUD):**
  - Left: `humair@dev:~$` with a subtle pulsing status dot (`ONLINE // OPEN TO ROLES`).
  - Right: Segmented toggle **`[ HUMAN ]`** / **`[ AGENT ]`**, plus a `Resume.pdf` link.
- **Human Mode (Default):**
  - **Hero:** Name, role, concise 2-line positioning statement, social links, and a copyable terminal widget: `$ curl <site-url>` with a one-click copy button.
  - **Deployed Systems (Projects):** Responsive 2-column grid with hairline borders (`1px solid #27272A`). Each card displays title, 1-line impact metric, and tech tags. Clicking a card opens `ProjectDrawer` with full details and the monospace architecture flow diagram.
  - **Execution Log (Experience):** Clean chronological timeline highlighting roles, dates, and quantified impact.
  - **Stack & Credentials:** Compact categorized skill chips + Education & Achievements (NUML BSCS, GDSC Lead, Microsoft Gold Student Ambassador).
  - **Agent Connect Footer:** Direct clickable links to `/llms.txt`, `/llms-full.txt`, `/api/profile.json`, and `/api/mcp` with a brief note explaining that the site is agent-ready.
- **Agent Mode (Toggled):**
  - Smoothly switches the main canvas to display the exact raw Markdown from `/llms-full.txt` in a clean monospace code viewer.
  - Sticky sub-header showing: `FORMAT: text/markdown`, estimated token count (e.g., `~1,250 tokens`), and a **"Copy Context for LLM"** button with copied confirmation state.

---

## 6. Visual Design Rules
- **Palette:**
  - Background: `#09090B` (deep obsidian)
  - Surface / Cards: `#111113`
  - Hairline Borders: `#27272A` (hover: `#3F3F46`)
  - Primary Text: `#FAFAFA`
  - Secondary Text: `#A1A1AA`
  - Single Accent: `#10B981` (emerald) or `#06B6D4` (cyan) — use sparingly for active states, status dot, and key metrics.
- **Strict Constraints:**
  - No forced terminal typing to navigate.
  - No heavy WebGL/3D canvas animations.
  - No skill percentage bars.
  - Fully responsive on mobile and desktop.

---

## 7. Implementation & Verification Plan
Execute in order:
1. **Phase 1 — Data & Formatters:** Create `src/data/profile.ts` from the attached resume and implement `src/lib/formatters.ts`.
2. **Phase 2 — Agent & CLI Layer:** Build `/llms.txt`, `/llms-full.txt`, `/api/profile.json`, `/api/cli`, `/api/mcp`, and `src/middleware.ts`.
3. **Phase 3 — UI & Dual Mode:** Build `layout.tsx` (with JSON-LD), `page.tsx`, `TopBar`, `HumanView`, `AgentView`, and `ProjectDrawer`.
4. **Phase 4 — Verification:** Run the dev server and verify:
   - `curl http://localhost:3000` returns ANSI-colored terminal resume.
   - `curl -H "Accept: text/markdown" http://localhost:3000` returns raw Markdown.
   - `curl http://localhost:3000/llms.txt` and `curl http://localhost:3000/llms-full.txt` return valid Markdown.
   - `curl -X POST http://localhost:3000/api/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'` returns the MCP tool list.
   - `npm run build` succeeds with zero TypeScript or ESLint errors.