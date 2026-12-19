# Product & Growth Metrics — TokenTrim

## North Star Metric

- **Completed Audits per Week** (users who finish entering ≥1 workload line and view the waterfall savings summary).

## Activation & Engagement

- Plain-English intake success rate vs. manual fallback rate.
- Shareable report creation rate (`POST /api/reports` clicks / completed audits).
- Average workload lines per audit.

## Conversion

- Price-alert signup rate among `<$1,000/mo` audits (`POST /api/leads`).
- Audit-call request rate among `≥$1,000/mo` audits.

## Reliability & Cost Guardrails

- CI pass rate (`typecheck`, `lint`, `vitest`, `next build`).
- Daily AI intake spend vs. `$4.50/day` safety cap (`getDailySpendStatus()`).
- API 429 rate-limit triggers per day.
