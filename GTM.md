# Go-To-Market (GTM) — TokenTrim

## Target Customer

- **Primary (High-Spend Tier, ≥$1,000/mo):** Seed–Series B engineering leads and AI founders running production LLM workloads who want defensible savings without degrading output quality.
- **Secondary (Self-Serve Tier, <$1,000/mo):** Indie hackers, hackathon teams, and small SaaS builders exploring model downgrades and prompt caching.

## Core Positioning

"Stop guessing your LLM bill. TokenTrim shows exact, non-double-counted savings across 6 providers in under 60 seconds."

## Distribution Channels

1. **Developer Communities:** Show HN, r/LocalLLaMA, r/SaaS, and X/Twitter threads contrasting real workload breakdowns (e.g., RAG vs. classification).
2. **Shareable Report Loop (`/report/[id]`):** Dynamic Open Graph preview cards make cost-audit links easy to paste in Slack, Notion, or investor updates—driving organic backlinks via the "Run Your Own Audit" CTA.
3. **Outbound Audits:** Use `CUSTOMER_CONVERSATIONS.md` insights to run 15-minute teardowns for teams spending ≥$1k/mo.

## Conversion Funnel

- `<$1,000/mo`: Price-alert email signup (`POST /api/leads`, `leadType: 'price_alert'`).
- `≥$1,000/mo`: Free architecture walkthrough / Meterline audit call (`leadType: 'audit_call'`).
