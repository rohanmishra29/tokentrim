export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'together';

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement =
  | 'must_stay_frontier'
  | 'good_enough'
  | 'cheapest_that_works';

export type QualityTier = 1 | 2 | 3; // 1 = Frontier, 2 = Mid, 3 = Economy

export interface ModelSpec {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  sizeClass: 'flagship' | 'mid' | 'small';
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  cacheWriteMultiplier: number;
  batchDiscountRate: number;
  supportsRoutingSplit: boolean;
  tiersByTask: Record<TaskType, QualityTier>;
  tradeOffNote: string;
}

export interface WorkloadLine {
  id: string;
  name: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchableShare: number;
  inferredFields?: string[];
}
