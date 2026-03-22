# Changelog

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-03-22

### Added
- Upload workflow: JSON upload page (`/cases`) accepts Xray exports, parses them via `upload-parser-service`, and posts to `/api/analyze-upload` for batch analysis
- Upload results workspace (`/cases/results`): two-panel view with case list sidebar and full detail (Gherkin, Playwright skeleton, notes) for each analysed case
- Export utilities (`upload-export.ts`): per-case `.feature`, `.spec.ts`, `notes.md`, ZIP package, and bulk ZIP-all export; Xray re-export as JSON
- Sample data endpoint (`/api/sample-upload-data`) and fixture (`public/sample-data/xray-upload-sample-30.json`) with 30 realistic Xray test cases
- Vitest test suite with 69 tests covering `assessment-service`, `normalization-service`, `gherkin-generation-service`, and `playwright-generation-service`
- `vitest.config.ts` configuration with path aliases matching Next.js tsconfig
- `TODOS.md` with P1/P2/P3 backlog items from plan review (Prisma persistence, Jira pagination, batch ZIP, Claude AI integration, polish items)
- `jszip` dependency for client-side ZIP generation

### Changed
- Home page (`/`) redesigned to a clean landing panel with German-language copy and a direct CTA to `/cases`
- Navigation updated: "Overview" + "Analysis" tabs replace previous multi-item nav; active state highlighting fixed
- `app-shell.tsx` simplified: two-item nav, improved responsive layout, gradient background
- `assessment-service.ts`: signal trace now recorded per step, confidence derived from signal deductions
- `pipeline-service.ts`: `buildCaseAnalysis` returns full `CaseAnalysis` shape including all three artifacts
- Export route (`/api/exports/cases/[caseId]/[artifact]`): wrapped in try/catch with proper 404/500 responses
- `demo-data.ts`: expanded with richer fixture data for all domain types
- `domain.ts`: `AssessmentSignal` type added; `CaseAnalysis` shape extended

### Fixed
- Export route missing error handling (now returns JSON error with appropriate status codes)
- Active nav item not highlighted on case detail and history pages (fixed `currentPath` prop threading)
