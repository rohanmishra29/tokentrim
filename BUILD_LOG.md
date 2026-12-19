# Build Log — TokenTrim (by Meterline)

## Day 1
2026-12-15
**Hours worked:** 2
**Shipped today:** Initialized the Next.js + TypeScript + Tailwind + Vitest repository, configured GitHub Actions CI (`.github/workflows/ci.yml`) for lint/typecheck/test checks, verified official December 15, 2026 API pricing and benchmark sources across 6 providers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`), and created the typed model registry (`src/data/models.ts`).
**Learned:** DeepSeek's live December 2026 catalog has two active models (`deepseek-v4-pro` and `deepseek-flash`) with peak/off-peak windows rather than a 3-model tier, and Google's Gemini 4 Hydrogen omits deferred batch support—both edge cases need explicit handling in the deterministic cost engine rather than blanket percentage assumptions.
**Stuck on:** Deciding the exact non-overlapping application order of optimization levers so prompt caching and model downgrades never double-count savings.
**Tomorrow:** Implement `src/lib/cost-engine.ts` with strict sequential lever math (Model Downgrade → Prompt Caching → Batch Processing → Confidence-Based Routing → Meterline 20% Committed Capacity), write 8+ Vitest unit tests, and reach out to 5 founders/developers for customer interviews.

## Day 2
2026-12-16
**Hours worked:** 3
**Shipped today:** Built the deterministic waterfall cost engine (`src/lib/cost-engine.ts`), strict Zod intake validation schema (`src/lib/intake-schema.ts`), and 10 passing Vitest unit tests (`__tests__/cost-engine.test.ts`, `__tests__/intake-schema.test.ts`, `TESTS.md`). Fixed Next.js 16 ESLint invocation in `package.json` so GitHub Actions CI runs green.
**Learned:** Partitioning traffic upfront into deferrable batch (`batchableShare`) vs. real-time (`1 - batchableShare`) and running model downgrade first prevents double-counting savings across levers, while still accurately capturing Gemini 4 Hydrogen's 0% batch discount and Together AI's lack of serverless prompt caching.
**Stuck on:** Next.js 16 replaced `next lint` with direct `eslint`, causing an initial CI/local lint path error until updated in `package.json`.
**Tomorrow:** Build Feature 2 (the `/api/parse-workload` server route using structured LLM JSON output with IP rate limiting, input cap, hard <= $5/day spend ceiling, and manual fallback) and Feature 1 (multi-line Workload Input UI with `localStorage` persistence and inferred-field badges).

## Day 3 (2026-12-17)
- Finalized `README.md` with architecture, waterfall math, and local verification instructions.
- Added `CUSTOMER_CONVERSATIONS.md` template to log buyer discovery and validation calls.
- Verified `tsc --noEmit`, `eslint`, `vitest` (10/10 passing), and `next build` all pass cleanly.

## Day 4 (2026-12-18)
- Added real backend lead capture (`POST /api/leads`) with Zod validation, honeypot field, IP rate limiting, Upstash Redis / local `.data/` storage, and optional Resend email delivery.
- Added shareable report snapshots (`POST /api/reports`, `/report/[id]`) with dynamic metadata and Open Graph preview images (`opengraph-image.tsx`).
- Wired the price-alert signup form to `/api/leads` and added `lead-schema` unit tests.

## Day 5 (2026-12-19)
- Added required engineering and entrepreneurial documentation: `ARCHITECTURE.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, and `METRICS.md`.
- Updated `TESTS.md` to document the 4 new `lead-schema` unit tests (14/14 passing).
- Prepared repo for final Vercel deployment and Day 6 customer interviews / retro.
