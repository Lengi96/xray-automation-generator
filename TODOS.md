# TODOS — Xray Automation Generator

Items identified during Mega Plan Review (2026-03-21, EXPANSION mode).
Format: `[Priority] [Effort] Title`

---

## P1 — Foundational

### [P1][L] Wire Prisma persistence into the pipeline

**What:** On each import and analyze run, write `ImportedTestCase`, `GenerationRun`, and `GeneratedArtifact` records to PostgreSQL. Detail and history pages read from DB instead of re-running the full pipeline.

**Why:** Currently every page render re-runs normalization + assessment + generation. The Prisma schema is fully designed but completely unused at runtime. The history page shows fabricated IDs and labels instead of real records. Without persistence, diffing across import runs, real history, and batch export are all blocked.

**Pros:** Enables real history, run versioning, artifact caching, batch export, and the entire 12-month product vision. Eliminates the O(n) Jira call on detail page.

**Cons:** Requires a running PostgreSQL instance. Migration must be run before deploying. Increases deploy complexity.

**Context:** The schema in `prisma/schema.prisma` is production-ready. `databaseEnabled` flag exists in `src/lib/env.ts`. Service layer (`import-service`, `pipeline-service`) needs a persistence write step after each analysis run. Detail and history pages should switch to DB reads when `databaseEnabled=true`.

**Depends on:** Nothing. Can be done independently.

---

### [P1][S] Jira pagination + single-issue fetch endpoint

**What:** Replace the hardcoded `maxResults=50` in `JiraClient.searchTests()` with a paginated loop (`startAt` + `maxResults`). Add a `GET /rest/api/3/issue/{key}` call in `JiraClient` for direct single-issue lookup.

**Why:** Clients with more than 50 test cases silently hit the ceiling — the app shows only 50 results with no indication that more exist. The detail page (`getTestCaseById`) calls `listTestCases()` (which fetches all 50) and then does `.find()` — one Jira API call for every detail page view.

**Pros:** Removes the 50-case ceiling. Makes the detail page O(1) instead of O(n).

**Cons:** Pagination adds complexity to `searchTests()`. Direct fetch requires a new method.

**Context:** `JiraClient` is in `src/services/integrations/jira-client.ts`. `LiveImportProvider.getTestCaseById()` is the O(n) caller. The fix is to add `GET /rest/api/3/issue/${key}` to JiraClient and call it directly from `getTestCaseById`.

**Depends on:** Nothing.

---

## P2 — High Value

### [P2][M] Batch ZIP export

**What:** A "Download All" button that packages all cases' `.feature`, `.spec.ts`, and `notes.md` files into a single ZIP download via a new API route.

**Why:** Clients want a single handoff package, not 3 individual file downloads per case multiplied by N test cases. A ZIP is the natural consulting deliverable format. `jszip` is already a dependency.

**Pros:** High consulting value, low engineering effort. jszip already included. Endpoint is a straightforward extension of existing export service.

**Cons:** Large Jira projects (50+ cases) will produce large ZIPs. Without persistence, the ZIP generation re-runs the full pipeline for every case.

**Context:** `jszip` in `package.json`. Existing per-case export route is in `src/app/api/exports/cases/[caseId]/[artifact]/route.ts`. New route: `GET /api/exports/batch`. `upload-export.ts` already has some export logic to leverage.

**Depends on:** Prisma persistence (P1) is recommended first so ZIP generation reads from DB rather than re-running the pipeline.

---

### [P2][L] Claude API integration for AI-assisted ambiguity detection

**What:** For steps flagged as ambiguous or missing expected results, call a Claude model to explain *why* the step is problematic and suggest a concrete rewrite.

**Why:** Deterministic heuristics (substring matching) are good for fast filtering but cannot explain nuanced ambiguity or offer domain-aware rewrites. Claude can make the tool's recommendations genuinely actionable rather than generic.

**Pros:** Converts the tool from a heuristic scanner into an intelligent assistant. Differentiates the product. Moderate cost — only called for flagged steps, not all steps.

**Cons:** Adds API cost and latency. Requires API key management. Assessment response time increases for flagged cases.

**Context:** README mentions "AI-assisted ambiguity detection with configurable low-cost model abstraction" as a roadmap item. Recommended model: `claude-haiku-4-5-20251001` (fast and cheap). New service: `src/services/ai-assessment-service.ts`. Call it only when `signals.length > 0` and an AI API key is configured.

**Depends on:** Nothing technically. But persistence (P1) is recommended first so AI results can be cached.

---

## P3 — Polish & Delight

### [P3][S] Copy-to-clipboard buttons on code blocks

**What:** Add a "Copy" button to the `CodeBlock` component that copies the code content to the clipboard.

**Why:** Consulting clients paste the Gherkin output directly into Jira and the Playwright output into their codebase. Manual text selection is friction. A copy button is a 20-minute addition that makes the tool feel polished.

**Context:** `src/components/code-block.tsx`. Browser Clipboard API (`navigator.clipboard.writeText`). Add as a client component wrapper since it needs `onClick`.

---

### [P3][S] Confidence score color coding on case list rows

**What:** Color the confidence percentage on case list rows: green (≥80%), yellow (50–79%), red (<50%).

**Why:** Currently confidence is only visible on the detail page. Seeing it at a glance in the list view lets a QA lead quickly spot which cases need the most attention without clicking into each one.

**Context:** Confidence value is available in `listItems` from `getDashboardData()` in `pipeline-service.ts`. Color logic: `confidence >= 80 → green`, `confidence >= 50 → yellow`, else `red`.

---

### [P3][M] Assessment signal debug panel on case detail page

**What:** Add a collapsible "Assessment Signals" panel on the case detail page showing the recorded signals with their step indices, types, and deductions.

**Why:** Clients will ask "why is this rated 47% confidence?". The signal trace (added in this sprint) contains the exact answer but is currently not surfaced in the UI. A debug panel makes assessments auditable and defensible.

**Context:** `analysis.assessment.signals` is now populated. Add a collapsible section to `src/app/cases/[caseId]/page.tsx` after the Assessment panel.

---

## Infrastructure

### [INF][M] Docker Compose for local development

**What:** A `docker-compose.yml` that starts a PostgreSQL instance for local development.

**Why:** Currently `db:push` requires a manually configured PostgreSQL connection. This creates friction for new contributors and makes the "wire persistence" feature harder to develop.

---

### [INF][S] GitHub Actions CI workflow

**What:** A `.github/workflows/ci.yml` that runs `tsc --noEmit`, `eslint`, and `vitest run` on every push and pull request.

**Why:** Zero CI currently. Tests can drift and type errors can accumulate silently. A basic CI prevents regressions from being merged.
