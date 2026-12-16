import { z } from 'zod';
import { MODEL_MAP } from '@/data/models';

export const ProviderIdSchema = z.enum([
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'together',
]);

export const TaskTypeSchema = z.enum([
  'chat',
  'classification',
  'summarisation',
  'code',
  'rag',
  'agentic',
]);

export const QualityRequirementSchema = z.enum([
  'must_stay_frontier',
  'good_enough',
  'cheapest_that_works',
]);

export const IntakeLineSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  provider: ProviderIdSchema,
  modelId: z.string().refine((id) => MODEL_MAP.has(id), {
    message: 'Unknown modelId; must match a supported model in registry',
  }),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(2_000_000),
  avgOutputTokens: z.number().int().min(1).max(500_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()).default([]),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
  assumptionsNote: z.string().max(400).optional(),
});

export type ValidatedIntakeResponse = z.infer<typeof IntakeResponseSchema>;
