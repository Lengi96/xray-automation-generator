# Xray Test Case -> Automation Generator

Consultant-grade MVP for converting manual Xray test cases into automation-ready assets without overstating what weak source tests can support.

## Problem Statement

Many teams keep high-level manual test cases in Jira/Xray but struggle to turn them into maintainable automation. The gap is not just code generation. It is usually poor step quality, missing assertions, weak traceability, and unclear data/setup expectations.

This project demonstrates a realistic internal tool that helps QA leads, test managers, and automation engineers move from:

- manual Xray test cases
- to normalized, reviewable automation assets

The output is intentionally conservative:

- Gherkin / Cucumber feature content
- Playwright TypeScript skeletons
- automation suitability assessment
- implementation notes, blockers, and warnings

## Why This Matters In QA Consulting

The main consulting value is not pretending to auto-generate runnable tests. It is making hidden test design problems visible early:

- ambiguous expected results
- visual/manual-only checks
- missing data setup
- external dependency risk
- reuse opportunities for fixtures and page objects

That makes the tool useful in modernization projects where teams need a bridge from test management to robust automation architecture.

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Prisma ORM
- PostgreSQL
- Optional internal auth gate with signed cookie session

## MVP Scope

Included:

- mock and live import modes
- Jira/Xray import abstraction
- normalization pipeline
- automation suitability heuristics
- Gherkin generation
- Playwright skeleton generation
- review UI for source, assessment, Gherkin, Playwright, and notes
- export endpoints for `.feature`, `.ts`, `.md`, `.json`
- Prisma schema and seed flow for traceability-oriented persistence

Intentionally excluded:

- write-back to Jira/Xray
- generated runnable automation with fabricated selectors
- enterprise SSO and admin credential management UI
- perfect NLP or full Xray field auto-discovery

## Architecture Overview

Frontend:

- dashboard for imported test cases and readiness metrics
- integration setup page
- case detail review page
- history page

Backend/service layer:

- `import-service`
- `normalization-service`
- `assessment-service`
- `gherkin-generation-service`
- `playwright-generation-service`
- `export-service`

Integration layer:

- `mock-xray-client`
- `jira-client`
- `xray-client`
- `live-import-provider`
- `integration-factory`

Persistence:

- Prisma schema for `Project`, `IntegrationConfig`, `ImportedTestCase`, `ImportedTestStep`, `GenerationRun`, `AutomationAssessment`, and `GeneratedArtifact`

## Data Flow

1. Import test cases from mock fixtures or Jira/Xray adapter.
2. Preserve raw source payload and external IDs for traceability.
3. Normalize steps, preconditions, and metadata into a clean internal model.
4. Assess automation suitability with explicit blockers and risks.
5. Generate Gherkin and Playwright skeletons.
6. Export practical review artifacts for engineering handoff.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env file:

```bash
cp .env.example .env
```

3. Configure the database if you want Prisma-backed persistence:

```bash
npm run db:push
npm run db:seed
```

4. Start the app:

```bash
npm run dev
```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string for Prisma
- `INTEGRATION_MODE`: `mock` or `live`
- `JIRA_BASE_URL`: base Jira URL for live imports
- `JIRA_EMAIL`: Jira account email
- `JIRA_API_TOKEN`: Jira API token
- `JIRA_PROJECT_KEY`: Jira project key used for test search
- `XRAY_STEPS_FIELD_ID`: Jira custom field ID containing Xray structured steps
- `XRAY_PRECONDITIONS_FIELD_ID`: Jira custom field ID containing Xray preconditions
- `AUTH_SECRET`: signing secret for optional internal auth
- `INTERNAL_ACCESS_PASSWORD`: shared password for optional internal auth

## Mock Vs Live Integration

Mock mode:

- default mode for demo and GitHub showcase
- deterministic seeded test cases
- no enterprise credentials required

Live mode:

- enabled with `INTEGRATION_MODE=live`
- uses Jira REST search plus configurable Xray field mapping
- keeps assumptions shallow to avoid hardcoding one tenant model too deeply

## Transformation Rules

- preserve business intent and source traceability
- flag missing expected results
- warn when a test case mixes multiple behaviours
- do not automate subjective visual validation blindly
- do not fabricate selectors, URLs, credentials, or environment details
- recommend reusable fixtures and page objects where the source implies repeated setup

## Limitations

- live import assumes Jira + Xray fields are exposed through known field IDs
- the MVP uses deterministic heuristics, not full AI reasoning
- generated Playwright output is a maintainable skeleton, not runnable application code
- poor manual test quality still requires human test design improvement

## Future Roadmap

- batch grouping of related Xray cases into shared feature files
- configurable field mapping UI backed by persisted integration configs
- generation history stored and browsed from PostgreSQL at runtime
- AI-assisted ambiguity detection with configurable low-cost model abstraction
- export packaging for multiple files in a single download
