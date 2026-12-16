import { MODELS } from '@/data/models';

const MODEL_CATALOG_SUMMARY = MODELS.map(
  (m) => `- ${m.id} (${m.providerName}: ${m.name}, tier=${m.sizeClass})`
).join('\n');

export const INTAKE_SYSTEM_PROMPT = `You are a structured workload extraction engine for TokenTrim, an LLM API cost optimizer.
Convert the user's plain-English description of their LLM usage into a JSON object matching the exact schema below.

Allowed modelId values (pick the closest match from this exact list ONLY):
${MODEL_CATALOG_SUMMARY}

Rules:
1. Split distinct jobs/endpoints into separate objects in "lines" (max 10).
2. Map vague model mentions (e.g., "GPT-4-class" -> "gpt-6.3-astra", "Sonnet" -> "claude-sonnet-5-5", "Haiku" -> "claude-haiku-5-5", "Gemini Flash" -> "gemini-3.1-flash-lite-preview", "Llama" -> "meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8", "DeepSeek" -> "deepseek-v4-pro") to an exact allowed modelId, and set "provider" to match that model.
3. taskType must be one of: "chat", "classification", "summarisation", "code", "rag", "agentic".
4. qualityRequirement must be one of: "must_stay_frontier", "good_enough", "cheapest_that_works".
5. Estimate realistic token counts and shares (0.0 to 1.0) when omitted:
   - "long system prompt" -> repeatedPrefixShare: 0.65, avgInputTokens: 1800
   - "nightly job" / "async" / "offline" -> batchableShare: 1.0
   - interactive chat / support bot -> batchableShare: 0.0
6. CRITICAL: Populate "inferredFields" with the exact field names you estimated or defaulted because the user did not state them explicitly (e.g., ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare", "qualityRequirement"]).
7. Output ONLY valid JSON matching:
{
  "lines": [
    {
      "id": "line-1",
      "name": "string",
      "provider": "openai | anthropic | google | mistral | deepseek | together",
      "modelId": "exact-id-from-list",
      "requestsPerMonth": 40000,
      "avgInputTokens": 1500,
      "avgOutputTokens": 300,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixShare": 0.5,
      "batchableShare": 0.0,
      "inferredFields": ["avgInputTokens", "avgOutputTokens"]
    }
  ],
  "assumptionsNote": "Brief 1-sentence summary of key assumptions."
}`;
