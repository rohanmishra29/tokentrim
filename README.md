# TokenTrim

Deterministic LLM API cost-audit and optimization calculator built with Next.js, TypeScript, Zod, and Tailwind CSS.

## How It Works

TokenTrim evaluates each workload line through a sequential waterfall engine (`src/lib/cost-engine.ts`) with **zero double-counting**:

1. **Model Downgrade** — Picks the lowest-cost eligible model that satisfies the line's quality requirement.
2. **Prompt Caching** — Applies cache-read discounts to the repeated prefix share.
3. **24h Batch API** — Applies provider batch discounts to the batchable traffic share.
4. **Economy Routing** — Routes easy real-time queries (40% share) to economy-tier models.
5. **Meterline 20% Commit** — Projects a flat 20% committed-capacity discount on the remaining spend.

Optional plain-English intake (`POST /api/parse-workload`) extracts structured workload lines with Zod validation, rate-limiting, and a daily spend guardrail—falling back gracefully to the manual editor if no API key is configured or a limit is hit.

## Project Structure

- `src/app/page.tsx` — Main calculator view wiring `WorkloadBuilder` and `ResultsDashboard`
- `src/app/api/parse-workload/route.ts` — Zod-validated plain-English AI intake endpoint
- `src/components/WorkloadBuilder.tsx` — Plain-English intake, multi-line editor, `Inferred` badges, and `localStorage` persistence
- `src/components/ResultsDashboard.tsx` — Waterfall breakdown bars, per-line savings cards, top-3 eligible models, and spend-tier CTAs
- `src/lib/cost-engine.ts` — Deterministic waterfall calculation engine
- `src/lib/prompts.ts` — Intake system prompt and normalization helpers
- `src/lib/rate-limit.ts` — In-memory rate limiter and daily budget guardrails
- `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `TESTS.md`, `BUILD_LOG.md`, `CUSTOMER_CONVERSATIONS.md` — Supporting docs and audit logs

## Local Development & Verification

```bash
npm install
npm run dev
```

Run the full CI verification suite:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## Optional Environment Variables

Create `.env.local` if you want to enable live plain-English AI parsing:

- `GEMINI_API_KEY`
- `OPENAI_API_KEY`

Without either key, the app runs fully client-side using the manual workload editor and deterministic pricing catalog.
