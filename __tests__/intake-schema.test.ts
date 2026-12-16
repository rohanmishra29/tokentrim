import { describe, expect, it } from 'vitest';
import { IntakeResponseSchema } from '@/lib/intake-schema';

describe('LLM Plain-English Intake Schema Validation', () => {
  it('8. accepts valid structured LLM extraction output and preserves inferredFields', () => {
    const validPayload = {
      lines: [
        {
          id: 'line-1',
          name: 'Customer Support Bot',
          provider: 'openai',
          modelId: 'gpt-6.3-astra',
          requestsPerMonth: 40_000,
          avgInputTokens: 1_800,
          avgOutputTokens: 350,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.7,
          batchableShare: 0,
          inferredFields: ['avgInputTokens', 'avgOutputTokens', 'repeatedPrefixShare'],
        },
      ],
      assumptionsNote: 'Mapped GPT-4-class support bot to GPT-6.3 Astra with long system prompt.',
    };
    const parsed = IntakeResponseSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.lines[0].inferredFields).toContain('avgInputTokens');
    }
  });

  it('9. rejects hallucinated model IDs not present in the verified model registry', () => {
    const hallucinatedPayload = {
      lines: [
        {
          id: 'line-1',
          name: 'Support Bot',
          provider: 'openai',
          modelId: 'gpt-99-ultra-hallucinated',
          requestsPerMonth: 40_000,
          avgInputTokens: 1_000,
          avgOutputTokens: 200,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.5,
          batchableShare: 0,
          inferredFields: [],
        },
      ],
    };
    const parsed = IntakeResponseSchema.safeParse(hallucinatedPayload);
    expect(parsed.success).toBe(false);
  });

  it('10. rejects out-of-bounds shares (>1.0) or negative token counts', () => {
    const invalidBounds = {
      lines: [
        {
          id: 'line-1',
          name: 'Nightly Job',
          provider: 'anthropic',
          modelId: 'claude-sonnet-5-5',
          requestsPerMonth: 200_000,
          avgInputTokens: -500,
          avgOutputTokens: 100,
          taskType: 'classification',
          qualityRequirement: 'cheapest_that_works',
          repeatedPrefixShare: 1.4,
          batchableShare: 1.0,
          inferredFields: [],
        },
      ],
    };
    const parsed = IntakeResponseSchema.safeParse(invalidBounds);
    expect(parsed.success).toBe(false);
  });
});
