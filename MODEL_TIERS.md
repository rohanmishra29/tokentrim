# Model Quality Tiers & Benchmark Grounding

TokenTrim maps user quality requirements (`"must stay frontier"`, `"good enough is fine"`, `"cheapest that works"`) to deterministic model capability tiers (`frontier` = Tier 1, `mid` = Tier 2, `economy` = Tier 3) per task type. A model is eligible for a workload line if its task-specific tier is **at or above** the user's required tier (`tier <= maxAllowedTier`).

## Tier Definitions
- **Tier 1 (`frontier`)**: Top-decile reasoning, multi-step planning, complex code synthesis, and low hallucination on hard benchmarks. Required when quality = `"must stay frontier"`.
- **Tier 2 (`mid`)**: Strong general instruction following, reliable RAG grounding, and multi-paragraph summarisation at 3–5x lower cost. Eligible when quality = `"good enough is fine"` or `"cheapest that works"`.
- **Tier 3 (`economy`)**: High-throughput classification, schema extraction, routing, and short-form chat. Eligible when quality = `"cheapest that works"` (and selectively for `"good enough is fine"` on structured tasks like classification/extraction).

## Per-Task Tier Matrix & Sources

| Model | Provider | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step | Benchmark / Documentation Source |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **GPT-6.3 Astra** | OpenAI | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | BenchLM Overall Leader (94.20) — https://benchlm.ai/openai/api-pricing |
| **Claude Opus 5.5** | Anthropic | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Anthropic Docs ("long-running agentic coding & knowledge work") — https://platform.claude.com/docs/en/about-claude/pricing |
| **Gemini 4 Carbon** | Google | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Google Cloud Model Garden Gemini 4 flagship tier — https://cloud.google.com/model-garden/pricing |
| **DeepSeek V4 Pro** | DeepSeek | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | Tier 1 | DeepSeek API Docs (thinking mode, 1M context, 384K output) — https://api-docs.deepseek.com/quick_start/pricing/ |
| **Mistral Large 4** | Mistral | Tier 1 | Tier 1 | Tier 1 | Tier 2 | Tier 1 | Tier 2 | Mistral Model Card (1M context MoE, native reasoning) — https://mistral.ai/pricing/ |
| **Llama 4 Maverick 17B-128E** | Together AI | Tier 2 | Tier 1 | Tier 1 | Tier 2 | Tier 2 | Tier 2 | Together AI Serverless Catalog — https://www.together.ai/pricing |
| **GPT-6.2 Sol** | OpenAI | Tier 2 | Tier 1 | Tier 1 | Tier 2 | Tier 2 | Tier 2 | OpenAI GPT-6.2 Sol documentation (mid-tier workhorse) — https://developers.openai.com/api/docs/pricing |
| **Claude Sonnet 5.5** | Anthropic | Tier 2 | Tier 1 | Tier 1 | Tier 1 | Tier 2 | Tier 2 | Anthropic Docs ("best combination of speed and intelligence") — https://platform.claude.com/docs/en/about-claude/pricing |
| **Gemini 4 Hydrogen** | Google | Tier 2 | Tier 1 | Tier 1 | Tier 2 | Tier 2 | Tier 2 | Google AI Studio Pricing & Free/Paid Tier Docs — https://aistudio.google.com/docs/pricing |
| **Mistral Large 3** | Mistral | Tier 2 | Tier 1 | Tier 2 | Tier 2 | Tier 2 | Tier 3 | Mistral AI Studio GA workhorse model card — https://mistral.ai/pricing/ |
| **DeepSeek V4.1 Flash** | DeepSeek | Tier 2 | Tier 1 | Tier 2 | Tier 2 | Tier 2 | Tier 3 | DeepSeek API Docs (`deepseek-flash` 1214 checkpoint) — https://api-docs.deepseek.com/quick_start/pricing/ |
| **Llama 3.3 70B Instruct** | Together AI | Tier 2 | Tier 1 | Tier 2 | Tier 3 | Tier 2 | Tier 3 | Together AI Serverless Catalog — https://www.together.ai/pricing |
| **GPT-6 Luna** | OpenAI | Tier 3 | Tier 2 | Tier 3 | Tier 3 | Tier 3 | Tier 3 | OpenAI GPT-6 Luna high-volume small model docs — https://developers.openai.com/api/docs/pricing |
| **Claude Haiku 5.5** | Anthropic | Tier 3 | Tier 1 | Tier 3 | Tier 3 | Tier 3 | Tier 3 | Anthropic Docs ("high-volume latency-sensitive classification & extraction") — https://platform.claude.com/docs/en/about-claude/pricing |
| **Gemini 3.1 Flash-Lite** | Google | Tier 3 | Tier 2 | Tier 3 | Tier 3 | Tier 3 | Tier 3 | Google AI Studio Pricing Docs — https://ai.google.dev/gemini-api/docs/pricing |
| **Ministral 3 3B** | Mistral | Tier 3 | Tier 2 | Tier 3 | Tier 3 | Tier 3 | Tier 3 | Mistral API Docs (symmetric $0.10/$0.10 edge/extraction model) — https://mistral.ai/pricing/ |
| **Qwen 3.5 9B** | Together AI | Tier 3 | Tier 2 | Tier 3 | Tier 3 | Tier 3 | Tier 3 | Together AI Serverless Catalog — https://www.together.ai/pricing |

## Judgment Calls & Trade-offs Made
1. **Promotion of small models on Classification/Extraction:** Models like `Claude Haiku 5.5` and `GPT-6 Luna` are Tier 3 for open-ended reasoning/coding, but Anthropic explicitly positions Haiku 5.5 for classification and extraction. Therefore, for `classification` tasks, `"good enough is fine"` permits Tier 2 models (`Haiku 5.5` is Tier 1 here; `GPT-6 Luna`, `Ministral 3 3B`, `Gemini 3.1 Flash-Lite`, and `Qwen 3.5 9B` are Tier 2), avoiding unnecessary over-provisioning.
2. **Code Generation & Agentic Caution:** Even when a user selects `"good enough is fine"`, `agentic` and `code` tasks restrict downgrades to Tier 1 or strong Tier 2 models (`Claude Sonnet 5.5`, `GPT-6.2 Sol`, `Gemini 4 Hydrogen`, `DeepSeek V4.1 Flash`) and never recommend 3B–9B models, because tool-calling loops compound small error rates across steps.
3. **DeepSeek 2-Model Lineup:** DeepSeek's live December 2026 API exposes two active models (`deepseek-v4-pro` and `deepseek-flash`). Instead of inventing a third DeepSeek model, we map `deepseek-v4-pro` to Flagship (Tier 1) and `deepseek-flash` to Mid/Fast (Tier 2).
