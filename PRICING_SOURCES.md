# Official LLM API Pricing Sources

All prices are in USD per 1,000,000 (1M) tokens at standard on-demand rates unless noted. Verified on **2026-12-15**.

## OpenAI
- **GPT-6.3 Astra** (`gpt-6.3-astra`, Flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Prompt caching: read $0.40 per 1M tokens (95% discount; writes free) — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Batch API (24h): input $4.00 / output $20.00 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-15
- **GPT-6.2 Sol** (`gpt-6.2-sol`, Mid-tier): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Prompt caching: read $0.10 per 1M tokens (95% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Batch API (24h): input $1.00 / output $5.00 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-15
- **GPT-6 Luna** (`gpt-6-luna`, Smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Prompt caching: read $0.01 per 1M tokens (90% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-15
  - Batch API (24h): input $0.05 / output $0.25 per 1M tokens (50% discount) — https://developers.openai.com/api/docs/pricing checked 2026-12-15

## Anthropic
- **Claude Opus 5.5** (`claude-opus-5-5`, Flagship): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Prompt caching: write (5m) $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Batch API (Message Batches): input $2.00 / output $10.00 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
- **Claude Sonnet 5.5** (`claude-sonnet-5-5`, Mid-tier): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Prompt caching: write (5m) $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Batch API (Message Batches): input $1.00 / output $5.00 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
- **Claude Haiku 5.5** (`claude-haiku-5-5`, Smallest, prompts <= 100K): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Prompt caching: write (5m) $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15
  - Batch API (Message Batches): input $0.05 / output $0.25 per 1M tokens (50% discount) — https://platform.claude.com/docs/en/about-claude/pricing checked 2026-12-15

## Google (Gemini)
- **Gemini 4 Carbon** (`gemini-4-carbon`, Flagship, Global endpoint): input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15
  - Prompt caching: read $0.20 per 1M tokens (implicit caching) — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15
  - Batch API (Deferred tier): input $2.00 / output $10.00 per 1M tokens (50% discount) — https://cloud.google.com/model-garden/pricing checked 2026-12-15
- **Gemini 4 Hydrogen** (`gemini-4-hydrogen`, Mid-tier, Global endpoint): input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15
  - Prompt caching: write $1.875 / read $0.075 per 1M tokens — https://cloud.google.com/model-garden/pricing checked 2026-12-15
  - Batch API: Not supported on Gemini 4 Hydrogen (0% batch discount applied in engine) — https://cloud.google.com/model-garden/pricing checked 2026-12-15
- **Gemini 3.1 Flash-Lite** (`gemini-3.1-flash-lite-preview`, Smallest): input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15
  - Prompt caching: read $0.025 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15
  - Batch API: input $0.125 / output $0.75 per 1M tokens (50% discount) — https://ai.google.dev/gemini-api/docs/pricing checked 2026-12-15

## Mistral
- **Mistral Large 4** (`mistral-large-4`, Flagship): input $1.36 / output $4.18 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-15
  - Prompt caching: read $0.14 per 1M tokens (10% of input rate) — https://mistral.ai/pricing/ checked 2026-12-15
  - Batch API (24h): input $0.68 / output $2.09 per 1M tokens (50% discount) — https://mistral.ai/pricing/ checked 2026-12-15
- **Mistral Large 3** (`mistral-large-2512`, Mid-tier): input $0.50 / output $1.50 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-15
  - Prompt caching: read $0.05 per 1M tokens (10% of input rate) — https://mistral.ai/pricing/ checked 2026-12-15
  - Batch API (24h): input $0.25 / output $0.75 per 1M tokens (50% discount) — https://mistral.ai/pricing/ checked 2026-12-15
- **Ministral 3 3B** (`ministral-3b-2512`, Smallest): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing/ checked 2026-12-15
  - Prompt caching: read $0.01 per 1M tokens (10% of input rate) — https://mistral.ai/pricing/ checked 2026-12-15
  - Batch API (24h): input $0.05 / output $0.05 per 1M tokens (50% discount) — https://mistral.ai/pricing/ checked 2026-12-15

## DeepSeek
- **DeepSeek V4 Pro** (`deepseek-v4-pro`, Flagship, Peak standard rate): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15
  - Prompt caching (automatic prefix reuse): hit $0.044 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15
  - Batch / Off-peak scheduling: input $0.66 / output $1.98 per 1M tokens (50% off-peak discount used for 24h deferrable workloads) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15
- **DeepSeek V4.1 Flash** (`deepseek-flash`, Mid-tier / Fast, Peak standard rate): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15
  - Prompt caching (automatic prefix reuse): hit $0.006 per 1M tokens (peak) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15
  - Batch / Off-peak scheduling: input $0.15 / output $0.60 per 1M tokens (50% off-peak discount) — https://api-docs.deepseek.com/quick_start/pricing/ checked 2026-12-15

## Open-Weight Models Hosted on Together AI
- **Llama 4 Maverick 17B-128E** (`meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8`, Flagship Open-Weight): input $0.85 / output $2.50 per 1M tokens — https://www.together.ai/pricing checked 2026-12-15
  - Prompt caching: Not advertised on serverless open-weight tier (0% cache discount applied in engine) — https://www.together.ai/pricing checked 2026-12-15
  - Batch API (24h): input $0.425 / output $1.25 per 1M tokens (50% discount) — https://www.together.ai/pricing checked 2026-12-15
- **Llama 3.3 70B Instruct** (`meta-llama/Llama-3.3-70B-Instruct-Turbo`, Mid-tier Open-Weight): input $1.04 / output $1.04 per 1M tokens — https://www.together.ai/pricing checked 2026-12-15
  - Prompt caching: Not advertised (0% cache discount) — https://www.together.ai/pricing checked 2026-12-15
  - Batch API (24h): input $0.52 / output $0.52 per 1M tokens (50% discount) — https://www.together.ai/pricing checked 2026-12-15
- **Qwen 3.5 9B** (`Qwen/Qwen3.5-9B`, Smallest Open-Weight): input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing checked 2026-12-15
  - Prompt caching: Not advertised (0% cache discount) — https://www.together.ai/pricing checked 2026-12-15
  - Batch API (24h): input $0.085 / output $0.125 per 1M tokens (50% discount) — https://www.together.ai/pricing checked 2026-12-15
