# Architecture — TokenTrim

TokenTrim is a Next.js (App Router, Turbopack) + TypeScript application that computes deterministic LLM API cost-optimization audits across six providers (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `together`).

## High-Level Data Flow

1. **Client UI (`WorkloadBuilder` & `ResultsDashboard`)**:
   - Users enter workload lines manually or via plain-English intake.
   - State persists in browser `localStorage` so refreshes do not lose work.
   - All cost math executes deterministically on the client via `src/lib/cost-engine.ts`.
2. **Deterministic Waterfall Engine (`src/lib/cost-engine.ts`)**:
   - Applies five sequential levers with **zero double-counting**:
     1. Model Downgrade (lowest-cost eligible model meeting quality requirement)
     2. Prompt Caching (cache-read discount on repeated prefix share)
     3. 24h Batch API (provider batch discount on batchable traffic)
     4. Economy Routing (40% easy real-time share routed to economy tier)
     5. Meterline 20% Commit (flat 20% committed-capacity discount)
3. **API Routes**:
   - `POST /api/parse-workload` — Optional AI intake using `GEMINI_API_KEY` or `OPENAI_API_KEY`. Protected by Zod validation (`IntakeResponseSchema`), per-IP rate limiting (10/min, 30/day), input length cap (1,200 chars), and a hard daily spend guardrail ($4.50 safety cap under the $5.00/day ceiling). Falls back gracefully to manual editing.
   - `POST /api/leads` — Validates email, lead type (`price_alert` or `audit_call`), and monthly spend via Zod (`LeadRequestSchema`). Includes a hidden honeypot field (`website`) and per-IP rate limiting (10/hr). Persists to Upstash Redis REST in production or `.data/leads.json` locally, with optional Resend transactional email delivery.
   - `POST /api/reports` & `/report/[id]` — Stores workload snapshots in Upstash Redis (90-day TTL) or `.data/reports/` locally and renders shareable report pages with partial prerendering (`<Suspense>`) and dynamic PNG Open Graph cards (`opengraph-image.tsx`).

## Security & Abuse Protection

- Strict Zod schemas on all API boundaries (`src/lib/intake-schema.ts`, `src/lib/lead-schema.ts`).
- Hashed source IPs (`sha256`, truncated to 12 hex chars) stored with leads instead of raw IPs.
- Local `.data/` directory excluded from Git via `.gitignore`.
