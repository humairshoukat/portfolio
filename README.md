# Humair Shoukat — Agent-Native Developer Portfolio

Minimalist, dark-mode, terminal-inspired developer portfolio, built natively for humans and AI agents / LLMs.

Built for **Humair Shoukat** (Full-Stack & Applied AI Engineer). Every human view, individual project page, Markdown dossier, search index, structured JSON response, `JSON-LD` graph, and read-only MCP tool/resource/prompt pulls from a single typed source of truth ([`src/data/profile.ts`](src/data/profile.ts)) so human and machine representations never drift out of sync.

## Features

- **Dual-Reality UI (`Human` ↔ `Agent`):** Minimalist editorial dark-mode interface with an interactive `(01) query` widget, `⌘K` / `/` Command & Search Palette, and an Agent Inspector for `/llms-full.txt`, `/llms.txt`, `/api/profile.json`, and live MCP & Search testing.
- **Individual Project Specs & Quick Drawer (`/projects/[slug]` & `/projects/[slug].md`):** Every deployed system has a statically generated SSR detail page with ASCII architecture flow diagrams, prev/next navigation, JSON-LD, and a clean Markdown mirror.
- **Unified Search (`/api/search?q=...` + MCP `search_portfolio` + `⌘K`):** Full-text ranked search across projects, experience, skills, education, and achievements — returning JSON or Markdown (`Accept: text/markdown`).
- **Content Negotiation & Discovery (`src/middleware.ts`):**
  - `Accept: text/markdown` on `/` or `/projects/<slug>` → returns clean raw Markdown with `x-markdown-tokens`.
  - `Accept: application/json` on `/` or `/projects/<slug>` → returns structured JSON.
  - RFC 8288 `Link` discovery headers, `robots.txt` welcoming AI crawlers, `sitemap.xml`, `/.well-known/mcp/server-card.json`, and RFC 9727 `/.well-known/api-catalog`.
- **Read-Only MCP Server (`/api/mcp`):** Streamable HTTP JSON-RPC 2.0 endpoint supporting tools (`get_profile`, `search_portfolio`, `list_projects`, `get_project_details`, `get_experience`, `get_contact`), resources (`portfolio://...`), and prompts (`summarize_candidate`, `evaluate_role_fit`).

## Machine-Readable Endpoints

| Endpoint | Method | Content-Type | Description |
| --- | --- | --- | --- |
| `/` | `GET` | Negotiated | SSR UI (humans), Markdown (`Accept: text/markdown`), or JSON (`Accept: application/json`) |
| `/projects/[slug]` | `GET` | Negotiated | Individual SSR project spec (or Markdown via `Accept: text/markdown` / `.md`) |
| `/llms.txt` | `GET` | `text/plain; charset=utf-8` | Concise `llmstxt.org` navigation index |
| `/llms-full.txt` | `GET` | `text/markdown; charset=utf-8` | Complete Markdown dossier with ASCII architecture diagrams |
| `/api/search?q=<term>` | `GET` | `application/json` / `text/markdown` | Full-text ranked search across projects, experience, skills, education, and achievements |
| `/api/profile.json` | `GET` | `application/json` | Full structured JSON payload |
| `/api/mcp` | `POST` | `application/json` | Read-only MCP JSON-RPC 2.0 server (`GET` returns discovery metadata) |
| `/.well-known/mcp/server-card.json` | `GET` | `application/json` | MCP Server Card discovery manifest |
| `/.well-known/api-catalog` | `GET` | `application/linkset+json` | RFC 9727 API catalog linkset |
| `/robots.txt` & `/sitemap.xml` | `GET` | `text/plain` / `application/xml` | AI-friendly crawler rules & full URL sitemap |

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4
- **Typography:** `Geist` & `Geist Mono` via `next/font/google`
- **Icons:** `lucide-react`
- **Deployment Target:** Vercel (Edge Middleware + Serverless Route Handlers)

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start local development server
- `npm run build` — Create optimized production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint checks

## Deployment (Vercel)

1. Import this repository in Vercel.
2. Set the environment variable:
   ```env
   NEXT_PUBLIC_SITE_URL=https://your-domain.com
   ```
3. Deploy — Edge Middleware and all route handlers work out of the box.

## Updating Profile Content

Edit [`src/data/profile.ts`](src/data/profile.ts) to update experience, projects, links, skills, or achievements. All UI views, Markdown endpoints, CLI output, JSON-LD, and MCP tool responses update automatically.

## License

[MIT](LICENSE)
