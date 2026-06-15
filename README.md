# Analyst.io

AI Powered Workspace for Business Analysts & Tech Consultants.

Analyst.io generates, organises, versions, and exports professional business deliverables: BRDs, user stories, gap analysis reports, acceptance criteria, requirements traceability matrices, use cases, slide decks, Mermaid diagrams, dataset insights, and more.

## Multi-agent architecture

This is not a thin wrapper around a chat endpoint. Every feature is handled by its own specialised agent module, executed by a shared pipeline:

```
User Input
  -> Input Validation          lib/agents/core/input-validator.ts
  -> Agent Prompt Builder      lib/agents/core/prompt-builder.ts
  -> OpenAI Model Call         lib/agents/core/agent-runner.ts (server only)
  -> Output Validation         lib/agents/core/output-validator.ts (one corrective retry)
  -> Quality Checker           lib/agents/core/quality-checker.ts
  -> Structured Formatter      per-agent formatOutput
  -> Save Agent Run            lib/agents/core/save-agent-run.ts (agent_runs table)
  -> Optional Save to Workspace
  -> Return Final Output
```

Each agent module declares its identity, role, goal, input schema with required field validation, prompt planning logic, output structure, quality checklist, and document type:

| Agent | Module | Model | Endpoint |
| --- | --- | --- | --- |
| BRD Agent | `lib/agents/brd-agent.ts` | gpt-4o | `POST /api/agents/brd` |
| User Story Agent | `lib/agents/user-story-agent.ts` | gpt-4o-mini | `POST /api/agents/user-story` |
| Gap Analysis Agent | `lib/agents/gap-analysis-agent.ts` | gpt-4o | `POST /api/agents/gap-analysis` |
| Acceptance Criteria Agent | `lib/agents/acceptance-criteria-agent.ts` | gpt-4o-mini | `POST /api/agents/acceptance-criteria` |
| RTM Agent | `lib/agents/rtm-agent.ts` | gpt-4o-mini | `POST /api/agents/rtm` |
| Use Case Agent | `lib/agents/use-case-agent.ts` | gpt-4o | `POST /api/agents/use-case` |
| Copilot Agent | `lib/agents/copilot-agent.ts` | gpt-4o-mini | `POST /api/agents/copilot` |
| Slide Agent | `lib/agents/slide-agent.ts` | gpt-4o | `POST /api/agents/slides` |
| Diagram Agent | `lib/agents/diagram-agent.ts` | gpt-4o | `POST /api/agents/diagram` |
| DataLens Agent | `lib/agents/datalens-agent.ts` | gpt-4o | `POST /api/agents/datalens` |
| Workspace Agent | `lib/agents/workspace-agent.ts` | gpt-4o-mini | `POST /api/agents/workspace` |

Model routing lives in `lib/agents/core/model-router.ts` and can be overridden with `OPENAI_MODEL_LARGE` and `OPENAI_MODEL_SMALL`.

## Interactive editors and agentic Copilot

Four modules go beyond generation into direct, editable interaction:

- **Diagram Builder** uses an Excalidraw canvas (`components/diagrams/DiagramEditor.tsx`). The Diagram Agent produces Mermaid, which is converted to editable shapes via `@excalidraw/mermaid-to-excalidraw`. Diagrams save as an editable scene (JSON), so reopening a saved diagram drops you back into a fully editable whiteboard. Export to SVG or PNG, or start from a blank canvas.
- **Slide Editor** is an in-app, PowerPoint-style editor (`components/slides/SlideEditor.tsx`). The Slide Agent returns semantic, layout-aware slides (`lib/slides/deck.ts` expands them into positioned elements) and honours a brand guideline plus exact brand colours. Drag, resize, restyle, and retype every element, add slides, then export a vector PDF. Saved decks reopen editable.
- **DataLens** auto-recommends charts from a cleaned dataset (`lib/datalens/recommend.ts`) and adds a drag-and-drop dashboard builder (`components/datalens/DashboardBuilder.tsx`, react-grid-layout) to mock a BI dashboard. Saved dashboards store their aggregated data, so they render without the raw file.
- **Agentic Copilot** is a tool-calling loop (`lib/agents/core/agentic-runner.ts`) that searches and reads your real workspace through RAG (`lib/agents/rag/*`, OpenAI embeddings + Supabase pgvector). Documents are embedded on save; Copilot grounds chat answers in your documents and cites its sources. Requires `supabase/agentic.sql`; degrades gracefully without it.

Every run, successful or failed, is logged to the `agent_runs` table with input, output, status, model, and token counts.

## Tech stack

- Next.js App Router with TypeScript
- Tailwind CSS v4, Plus Jakarta Sans, Lucide icons
- Supabase Auth and Postgres with row level security
- OpenAI SDK, server side only
- Mermaid.js for diagram rendering, Recharts for charts
- jsPDF and docx for client side PDF and DOCX export
- PapaParse and SheetJS for local CSV and Excel parsing

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Create a project at https://supabase.com.
2. Open the SQL editor and run, in order:
   - `supabase/schema.sql`
   - `supabase/rls-policies.sql`
   - `supabase/seed-none.sql` (intentionally empty: this app ships with no mock data)
   - `supabase/agentic.sql` (optional but recommended: enables Copilot RAG over your workspace via pgvector; the app runs fine without it and Copilot simply answers without workspace grounding)
3. In Authentication settings, configure the Site URL (http://localhost:3000 for local dev). Email confirmation can be on or off; both flows are supported.

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```
OPENAI_API_KEY=             your OpenAI key, server side only
NEXT_PUBLIC_SUPABASE_URL=   from Supabase Settings -> API
NEXT_PUBLIC_SUPABASE_ANON_KEY=  from Supabase Settings -> API
SUPABASE_SERVICE_ROLE_KEY=  optional, server admin actions only
```

No key is ever hardcoded, committed, or exposed to the browser. If `OPENAI_API_KEY` is missing, agent endpoints return: `OpenAI API key is not configured.`

### 4. Run

```bash
npm run dev
```

Visit http://localhost:3000, create an account, and start generating.

## Deploying to Vercel

1. Push this repository to GitHub and import it in Vercel.
2. Add the same four environment variables in the Vercel project settings.
3. Update the Supabase Auth Site URL and redirect URLs to your production domain (`https://your-domain/auth/callback`).
4. Deploy. No further configuration is needed.

## Data and security model

- All `/dashboard` routes are protected by middleware; unauthenticated visitors are redirected to `/login`, and signed in users are redirected away from `/login` and `/signup`.
- Row level security restricts every table (profiles, projects, folders, documents, document versions, agent runs, exports, notifications, templates) to the owning user.
- The dashboard shows only real database data. With a fresh account you see honest zeros and empty states, never fabricated documents, stats, or team members.
- Saving over a document creates a row in `document_versions` and increments the version; any version can be restored, which itself creates a new version.
- Exports (PDF, DOCX, CSV for tables, SVG for diagrams, Markdown, JSON for decks) are generated client side and logged to the `exports` table. Unsupported combinations return "Export type not available yet." rather than a fake success.
- DataLens parses CSV and Excel files locally in the browser; only the dataset profile and a small sample of rows are sent to the model. Charts are computed over the full dataset locally. The code is structured (`lib/datalens/`) so a Python analysis service can replace the JavaScript engine later.

## Project structure

```
app/                    UI routes (App Router) and API routes
  api/agents/...        one endpoint per agent
  api/documents|projects|folders|exports
  dashboard/...         protected workspace pages
components/             layout, ui, agents, workspace, dashboard, datalens, diagrams, auth
lib/
  agents/               11 agent modules + registry + route handler factory
  agents/core/          shared agent pipeline (runner, validators, router, logging)
  supabase/             browser, server, admin clients + middleware helper
  exports/              pdf, docx, csv, svg, markdown exporters
  datalens/             parsing, profiling, aggregation
  validators/           API request validation helpers
  utils/                constants, dates, navigation, stats
supabase/               schema.sql, rls-policies.sql, seed-none.sql, agentic.sql
```
