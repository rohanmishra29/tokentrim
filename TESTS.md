# Automated Test Suite

TokenTrim uses **Vitest** for fast, deterministic unit testing of the cost calculation engine and Zod LLM intake validation.

## How to Run
Run `npm test` in the project root. This command is also executed automatically on every push to `main` via `.github/workflows/ci.yml`.

## Test Inventory (10 Automated Tests)

| # | File | Test Name | What It Covers |
| :- | :--- | :--- | :--- |
| 1 | `__tests__/cost-engine.test.ts` | `calculates exact baseline monthly cost from published per-token prices` | Verifies raw input/output token multiplication against published USD/1M rates (`GPT-6.3 Astra`). |
| 2 | `__tests__/cost-engine.test.ts` | `respects "must_stay_frontier" by never downgrading to mid or economy models` | Ensures Tier 1 quality constraints on `agentic` tasks block mid/small model downgrades. |
| 3 | `__tests__/cost-engine.test.ts` | `prevents double-counting: caching & batch are computed on downgraded model, not replaced model` | Proves sequential waterfall isolation: caching savings are calculated on the cheaper target model rather than the replaced flagship model, and lever sums equal total list savings. |
| 4 | `__tests__/cost-engine.test.ts` | `partitions traffic cleanly so 100% batchable workloads apply 0% real-time prompt caching` | Ensures deferrable batch traffic (`batchableShare = 1.0`) and real-time caching/routing do not overlap on the same tokens. |
| 5 | `__tests__/cost-engine.test.ts` | `applies 0% batch savings when target model lacks Batch API support (Gemini 4 Hydrogen)` | Validates provider-specific capability flags (`batchDiscountRate = 0` on Gemini 4 Hydrogen). |
| 6 | `__tests__/cost-engine.test.ts` | `applies Meterline 20% committed capacity discount only after list-price levers` | Verifies the 20% Meterline discount applies to post-optimization spend and classifies `>=$1,000/mo` savings into `high_savings`. |
| 7 | `__tests__/cost-engine.test.ts` | `flags already-efficient low-spend workloads honestly when savings < $50/mo` | Verifies honest low-savings detection (`already_efficient`) when workloads already run on economy models. |
| 8 | `__tests__/intake-schema.test.ts` | `accepts valid structured LLM extraction output and preserves inferredFields` | Validates well-formed structured JSON output from the plain-English intake LLM and tracks inferred fields. |
| 9 | `__tests__/intake-schema.test.ts` | `rejects hallucinated model IDs not present in the verified model registry` | Ensures unknown or hallucinated model IDs trigger schema failure and fall back cleanly to the manual form. |
| 10 | `__tests__/intake-schema.test.ts` | `rejects out-of-bounds shares (>1.0) or negative token counts` | Guards against malformed percentages (`> 1.0`) or negative token counts in LLM JSON responses. |

## Day 5 Additions (Lead Schema & Rate Limiting)
- `__tests__/lead-schema.test.ts` (4 tests):
  - Accepts valid `price_alert` and `audit_call` payloads and normalizes email casing/whitespace.
  - Rejects invalid email addresses.
  - Rejects negative monthly spend values.
  - Blocks requests exceeding the hourly per-IP rate limit.
- Total test suite: **3 test files, 14 tests passing**.

## Day 5 Additions (Lead Schema & Rate Limiting)
- `__tests__/lead-schema.test.ts` (4 tests):
  - Accepts valid `price_alert` and `audit_call` payloads and normalizes email casing/whitespace.
  - Rejects invalid email addresses.
  - Rejects negative monthly spend values.
  - Blocks requests exceeding the hourly per-IP rate limit.
- Total test suite: **3 test files, 14 tests passing**.
