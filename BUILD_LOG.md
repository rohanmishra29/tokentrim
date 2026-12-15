# Build Log — TokenTrim (by Meterline)

## Day 1
2026-12-15
**Hours worked:** 2
**Shipped today:** Initialized the Next.js + TypeScript + Tailwind + Vitest repository, configured GitHub Actions CI (`.github/workflows/ci.yml`) for lint/typecheck/test checks, verified official December 15, 2026 API pricing and benchmark sources across 6 providers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`), and created the typed model registry (`src/data/models.ts`).
**Learned:** DeepSeek's live December 2026 catalog has two active models (`deepseek-v4-pro` and `deepseek-flash`) with peak/off-peak windows rather than a 3-model tier, and Google's Gemini 4 Hydrogen omits deferred batch support—both edge cases need explicit handling in the deterministic cost engine rather than blanket percentage assumptions.
**Stuck on:** Deciding the exact non-overlapping application order of optimization levers so prompt caching and model downgrades never double-count savings.
**Tomorrow:** Implement `src/lib/cost-engine.ts` with strict sequential lever math (Model Downgrade → Prompt Caching → Batch Processing → Confidence-Based Routing → Meterline 20% Committed Capacity), write 8+ Vitest unit tests, and reach out to 5 founders/developers for customer interviews.
