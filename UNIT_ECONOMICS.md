# Unit Economics — TokenTrim

## Variable Cost Structure

- **Deterministic Calculator:** **$0.00 / audit** (runs entirely in the browser).
- **AI Plain-English Intake (`POST /api/parse-workload`):**
  - Guardrailed at **1,200 input chars**, **10 req/min/IP**, **30 req/day/IP**, and a **$4.50/day safety cap** (hard ceiling under $5.00/day).
  - Worst-case monthly AI intake spend: **≤ $135/mo** if capped out every single day.
- **Hosting & Storage:** Vercel Hobby/Pro + Upstash Redis free tier + Resend free tier keep MVP fixed costs near **$0–$20/mo**.

## Revenue & Value Model

- **Free Tool / Lead Magnet:** Zero friction to run audits and share `/report/[id]` links.
- **Meterline Committed-Capacity Wedge:** For high-spend teams (≥$1,000/mo), the 20% committed discount creates immediate ROI. Even a single converted $5,000/mo customer saves $1,000/mo and easily covers months of tool operating cost.
