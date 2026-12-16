import { MODELS, MODEL_MAP } from '@/data/models';
import {
  ModelSpec,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
} from '@/types/workload';

export interface ModelOptionSummary {
  model: ModelSpec;
  monthlyCost: number;
  qualityTier: QualityTier;
  isCurrent: boolean;
}

export interface LineOptimizationResult {
  line: WorkloadLine;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number; // after levers 1-4 (list prices)
  meterlineMonthlyCost: number; // after lever 5 (20% Meterline discount)
  savingsBreakdown: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    meterlineCommitted: number;
    totalListSavings: number;
    totalWithMeterline: number;
  };
  reason: string;
  topThreeOptions: ModelOptionSummary[];
}

export interface ReportSummary {
  lines: LineOptimizationResult[];
  totalCurrentMonthly: number;
  totalOptimizedMonthly: number;
  totalMeterlineMonthly: number;
  totalMonthlyListSavings: number;
  totalAnnualListSavings: number;
  totalMonthlyWithMeterline: number;
  totalAnnualWithMeterline: number;
  leverTotals: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
    meterlineCommitted: number;
  };
  verdictTier: 'high_savings' | 'moderate_savings' | 'already_efficient';
}

export const ROUTING_EASY_SHARE = 0.4; // 40% easy real-time queries routed to economy model
export const METERLINE_DISCOUNT_RATE = 0.2; // Flat 20% committed capacity discount

export function getMaxAllowedTier(req: QualityRequirement): QualityTier {
  switch (req) {
    case 'must_stay_frontier':
      return 1;
    case 'good_enough':
      return 2;
    case 'cheapest_that_works':
      return 3;
  }
}

export function calculateBaseMonthlyCost(
  model: ModelSpec,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputTokensM = (requestsPerMonth * avgInputTokens) / 1_000_000;
  const outputTokensM = (requestsPerMonth * avgOutputTokens) / 1_000_000;
  return inputTokensM * model.inputPer1M + outputTokensM * model.outputPer1M;
}

export function getEligibleModelsForLine(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): ModelSpec[] {
  const maxTier = getMaxAllowedTier(qualityRequirement);
  return MODELS.filter((m) => m.tiersByTask[taskType] <= maxTier);
}
function getCheapestRouterTarget(): ModelSpec {
  const economyModels = MODELS.filter((m) => m.sizeClass === 'small');
  return economyModels.reduce((best, cur) =>
    cur.inputPer1M + cur.outputPer1M < best.inputPer1M + best.outputPer1M ? cur : best
  );
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = MODEL_MAP.get(line.modelId) ?? MODELS[0];
  const eligible = getEligibleModelsForLine(line.taskType, line.qualityRequirement);

  // Rank eligible models by baseline monthly cost
  const ranked: ModelOptionSummary[] = eligible
    .map((model) => ({
      model,
      monthlyCost: calculateBaseMonthlyCost(
        model,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ),
      qualityTier: model.tiersByTask[line.taskType],
      isCurrent: model.id === currentModel.id,
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const currentMonthlyCost = calculateBaseMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // Lever 1: Model Downgrade (only switch if eligible alternative is strictly cheaper)
  const cheapestEligible = ranked[0]?.model ?? currentModel;
  const costAfterDowngrade = Math.min(
    currentMonthlyCost,
    calculateBaseMonthlyCost(
      cheapestEligible,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens
    )
  );
  const recommendedModel =
    costAfterDowngrade < currentMonthlyCost - 0.01 ? cheapestEligible : currentModel;
  const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  // Partition traffic into deferrable batch share vs. real-time share (prevents double-counting)
  const batchShare = Math.min(1, Math.max(0, line.batchableShare));
  const realtimeShare = 1 - batchShare;
  const prefixShare = Math.min(1, Math.max(0, line.repeatedPrefixShare));

  const totalInputM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const totalOutputM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;

  // Lever 2: Prompt Caching on real-time repeated prefix tokens (on recommendedModel)
  let cachingSavings = 0;
  if (
    recommendedModel.cacheReadPer1M !== null &&
    prefixShare > 0 &&
    realtimeShare > 0
  ) {
    const cacheableInputM = totalInputM * realtimeShare * prefixShare;
    const uncachedInputCost = cacheableInputM * recommendedModel.inputPer1M;
    // Assume 98% cache hit rate, 2% cache write/refresh at cacheWriteMultiplier
    const effectiveCacheRate =
      0.98 * recommendedModel.cacheReadPer1M +
      0.02 * recommendedModel.inputPer1M * recommendedModel.cacheWriteMultiplier;
    const cachedInputCost = cacheableInputM * effectiveCacheRate;
    cachingSavings = Math.max(0, uncachedInputCost - cachedInputCost);
  }

  // Lever 3: Batch Processing on deferrable share (on recommendedModel)
  let batchSavings = 0;
  if (batchShare > 0 && recommendedModel.batchDiscountRate > 0) {
    const batchBaseCost =
      (totalInputM * recommendedModel.inputPer1M +
        totalOutputM * recommendedModel.outputPer1M) *
      batchShare;
    batchSavings = batchBaseCost * recommendedModel.batchDiscountRate;
  }

  // Lever 4: Confidence-Based Routing (40% of real-time non-cached traffic to economy model)
  let routingSavings = 0;
  const routerTarget = getCheapestRouterTarget();
  if (
    recommendedModel.supportsRoutingSplit &&
    recommendedModel.id !== routerTarget.id &&
    line.taskType !== 'agentic' &&
    realtimeShare > 0
  ) {
    const routableRealtimeShare = realtimeShare * ROUTING_EASY_SHARE;
    const uncachedInputFraction =
      recommendedModel.cacheReadPer1M !== null ? 1 - prefixShare : 1;

    const currentRoutableCost =
      totalInputM * routableRealtimeShare * uncachedInputFraction * recommendedModel.inputPer1M +
      totalOutputM * routableRealtimeShare * recommendedModel.outputPer1M;

    const routedTargetCost =
      totalInputM * routableRealtimeShare * uncachedInputFraction * routerTarget.inputPer1M +
      totalOutputM * routableRealtimeShare * routerTarget.outputPer1M;

    routingSavings = Math.max(0, currentRoutableCost - routedTargetCost);
  }

  const optimizedMonthlyCost = Math.max(
    0,
    currentMonthlyCost - downgradeSavings - cachingSavings - batchSavings - routingSavings
  );

  // Lever 5: Meterline 20% Committed Capacity discount on top of post-optimization list spend
  const meterlineCommittedSavings = optimizedMonthlyCost * METERLINE_DISCOUNT_RATE;
  const meterlineMonthlyCost = optimizedMonthlyCost - meterlineCommittedSavings;

  // Build concise 1-sentence rationale
  const actions: string[] = [];
  if (downgradeSavings > 0.5) {
    actions.push(`switch to ${recommendedModel.name} (Tier ${recommendedModel.tiersByTask[line.taskType]} for ${line.taskType})`);
  }
  if (cachingSavings > 0.5) {
    actions.push(`cache ${Math.round(prefixShare * 100)}% repeated prefix`);
  }
  if (batchSavings > 0.5) {
    actions.push(`move ${Math.round(batchShare * 100)}% async traffic to Batch API`);
  }
  if (routingSavings > 0.5) {
    actions.push(`route 40% easy real-time queries to ${routerTarget.name}`);
  }

  const reason =
    actions.length > 0
      ? `Recommended: ${actions.join(', ')} to cut monthly list spend by $${(
          downgradeSavings +
          cachingSavings +
          batchSavings +
          routingSavings
        ).toFixed(2)}.`
      : `${currentModel.name} is already optimal for your ${line.taskType} quality constraint and traffic profile.`;

  // Top 3 options ensuring current model is visible if not in top 3
  const topThreeOptions = ranked.slice(0, 3);

  return {
    line,
    currentModel,
    recommendedModel,
    currentMonthlyCost,
    optimizedMonthlyCost,
    meterlineMonthlyCost,
    savingsBreakdown: {
      downgrade: downgradeSavings,
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
      meterlineCommitted: meterlineCommittedSavings,
      totalListSavings: downgradeSavings + cachingSavings + batchSavings + routingSavings,
      totalWithMeterline:
        downgradeSavings +
        cachingSavings +
        batchSavings +
        routingSavings +
        meterlineCommittedSavings,
    },
    reason,
    topThreeOptions,
  };
}

export function generateReport(lines: WorkloadLine[]): ReportSummary {
  const results = lines.map(optimizeWorkloadLine);

  const totalCurrentMonthly = results.reduce((s, r) => s + r.currentMonthlyCost, 0);
  const totalOptimizedMonthly = results.reduce((s, r) => s + r.optimizedMonthlyCost, 0);
  const totalMeterlineMonthly = results.reduce((s, r) => s + r.meterlineMonthlyCost, 0);

  const leverTotals = results.reduce(
    (acc, r) => ({
      downgrade: acc.downgrade + r.savingsBreakdown.downgrade,
      caching: acc.caching + r.savingsBreakdown.caching,
      batch: acc.batch + r.savingsBreakdown.batch,
      routing: acc.routing + r.savingsBreakdown.routing,
      meterlineCommitted: acc.meterlineCommitted + r.savingsBreakdown.meterlineCommitted,
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0, meterlineCommitted: 0 }
  );

  const totalMonthlyListSavings = Math.max(0, totalCurrentMonthly - totalOptimizedMonthly);
  const totalMonthlyWithMeterline = Math.max(0, totalCurrentMonthly - totalMeterlineMonthly);

  let verdictTier: ReportSummary['verdictTier'] = 'moderate_savings';
  if (totalMonthlyWithMeterline >= 1000) {
    verdictTier = 'high_savings';
  } else if (totalMonthlyListSavings < 50) {
    verdictTier = 'already_efficient';
  }

  return {
    lines: results,
    totalCurrentMonthly,
    totalOptimizedMonthly,
    totalMeterlineMonthly,
    totalMonthlyListSavings,
    totalAnnualListSavings: totalMonthlyListSavings * 12,
    totalMonthlyWithMeterline,
    totalAnnualWithMeterline: totalMonthlyWithMeterline * 12,
    leverTotals,
    verdictTier,
  };
}
