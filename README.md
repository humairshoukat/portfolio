# Humair Shoukat — Agent-Native Developer Portfolio

Minimalist, dark-mode, terminal-inspired developer portfolio for **Humair Shoukat** (Full-Stack & Applied AI Engineer), built natively for **humans**, **CLI tools (`curl`)**, and **AI agents / LLMs**.

Every human view, Markdown file, ANSI terminal card, structured JSON response, `JSON-LD` graph, and read-only MCP tool pulls from a single typed source of truth ([`src/data/profile.ts`](src/data/profile.ts)) so human and machine representations never drift out of sync.

## Features

- **Dual-Reality HUD UI (`[ HUMAN ]` ↔ `[ AGENT ]`):** Server-rendered dark HUD interface with instant switching to the raw `/llms-full.txt` Markdown dossier, token estimate, and one-click **Copy Context for LLM**.
- **Interactive Architecture Drawer:** Click any project card to inspect full system details, live deployment links, and monospace ASCII architecture flow diagrams.
- **Content Negotiation (`src/middleware.ts`):**
  - `curl <url>` → returns an 80-column ANSI-colored terminal resume (`/api/cli`).
  - `curl -H "Accept: text/markdown" <url>` (or `Accept: text/plain`) → returns clean raw Markdown (`/llms-full.txt`).
  - Browsers (`Accept: text/html`) → receive the full SSR portfolio with embedded Schema.org `JSON-LD` (`Person` + `SoftwareSourceCode`).
- **Read-Only MCP Server (`/api/mcp`):** JSON-RPC 2.0 endpoint exposing `get_profile`, `list_projects`, `get_project_details`, `get_experience`, and `get_contact`.

## Machine-Readable Endpoints

| Endpoint | Method | Content-Type | Description |
| --- | --- | --- | --- |
| `/` | `GET` | Negotiated | SSR UI (browser), ANSI CLI (`curl`), or Markdown (`Accept: text/markdown`) |
| `/llms.txt` | `GET` | `text/plain; charset=utf-8` | Concise `llmstxt.org` index |
| `/llms-full.txt` | `GET` | `text/markdown; charset=utf-8` | Complete Markdown dossier with ASCII architecture diagrams |
| `/api/profile.json` | `GET` | `application/json` | Full structured JSON payload |
| `/api/cli` | `GET` | `text/plain; charset=utf-8` | 80-column box-drawn ANSI terminal resume |
| `/api/mcp` | `POST` | `application/json` | Read-only MCP JSON-RPC 2.0 server (`GET` returns discovery metadata) |

### Quick CLI & MCP Examples

```bash
# ANSI terminal resume
curl http://localhost:3000

# Raw Markdown dossier for LLMs
curl -H "Accept: text/markdown" http://localhost:3000

# List available MCP tools
curl -X POST http://localhost:3000/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# Inspect a specific project via MCP
curl -X POST http://localhost:3000/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_project_details","arguments":{"slug":"omnia-sts"}}}'
```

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
