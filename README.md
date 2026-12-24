# Humair Shoukat — Portfolio

Minimalist, dark-mode, terminal-inspired developer portfolio, built natively for humans and AI agents / LLMs.

**Live:** [humairshoukat.vercel.app](https://humairshoukat.vercel.app)

Everything on the site — human UI, grounded RAG Q&A, project specs, Markdown dossiers, structured JSON, JSON-LD, and MCP tools — is generated from a single source of truth ([`src/data/profile.ts`](src/data/profile.ts)).

## Highlights

- **Human ↔ Agent Toggle:** Editorial dark-mode portfolio with a live Agent Inspector for Markdown, JSON, and live MCP testing.
- **Grounded RAG Q&A (`(01) ask`):** Lightweight TF-IDF retrieval over resume, experience, and project specs with clickable source citations (`/api/ask`).
- **Project Specs & Markdown Mirrors:** Individual pages (`/projects/[slug]`) with ASCII architecture diagrams and clean `.md` equivalents (`/projects/[slug].md`).
- **Agent-Native Endpoints:** Content negotiation (`Accept: text/markdown` / `application/json`), RFC 8288 `Link` headers, `robots.txt`, `sitemap.xml`, and a read-only MCP JSON-RPC 2.0 server (`/api/mcp`).

## Agent & Machine Endpoints

| Endpoint | Description |
| --- | --- |
| `/llms.txt` | Full Markdown dossier, agent guidance & architecture diagrams |
| `/docs` | Public API & agent integration documentation |
| `/openapi.json` | Typed OpenAPI 3.1 specification |
| `/projects/[slug].md` | Individual project specs in Markdown |
| `/api/ask?q=<question>` | Grounded RAG Q&A with source citations |
| `/api/search?q=<query>` | Ranked search (JSON or Markdown) |
| `/api/profile.json` | Structured JSON profile |
| `/api/mcp` | Read-only MCP server (tools, resources, prompts) |
| `/.well-known/mcp/server-card.json` | MCP discovery manifest |
| `/.well-known/api-catalog` | RFC 9727 API catalog |
| `/robots.txt` & `/sitemap.xml` | AI crawler rules & sitemap |

## Tech Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Geist & Geist Mono · Vercel

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Edit [`src/data/profile.ts`](src/data/profile.ts) to update profile content — all human and agent endpoints update automatically.

## License

[MIT](LICENSE)
