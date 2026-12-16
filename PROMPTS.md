# Plain-English Workload Intake Prompts & Schema

TokenTrim uses an LLM strictly to translate a user's plain-English workload description into structured `WorkloadLine` objects for review before deterministic cost calculation runs.

## System Prompt (`INTAKE_SYSTEM_PROMPT`)
The active prompt in `src/lib/prompts.ts` instructs the model to:
1. Split multi-job plain-English descriptions into separate workload lines (up to 10).
2. Map vague model names (e.g., "GPT-4-class", "Sonnet", "Haiku", "Gemini Flash", "Llama", "DeepSeek") onto verified model IDs in `src/data/models.ts`.
3. Infer realistic defaults for omitted token counts, repeated prefix caching share, and 24-hour batchable share, while explicitly listing every inferred field name in `inferredFields`.
4. Return strict JSON validated at runtime via `IntakeResponseSchema` (Zod).

## What Didn't Work in Early Iterations & How We Fixed It
- **Free-form model strings:** Early drafts let the model return strings like `"gpt-4o"` or `"claude-3.5-sonnet"`, which failed `MODEL_MAP` lookups downstream. We locked `modelId` to an explicit enum/registry check in `IntakeResponseSchema` and injected the exact allow-list into `INTAKE_SYSTEM_PROMPT`.
- **Mismatched provider vs. modelId:** When the model picked a valid `modelId` but paired it with a mismatched `provider` string, Zod rejected the payload. In `/api/parse-workload/route.ts`, we normalize `provider` directly from `MODEL_MAP.get(modelId)` before running `IntakeResponseSchema.safeParse`.
- **Silent inference ambiguity:** Users need to see which token estimates were guessed vs. stated. Requiring `inferredFields` and rendering an "Inferred" badge per field in the review table makes assumptions transparent before calculating costs.
