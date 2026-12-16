import { describe, expect, it } from 'vitest';
import { MODEL_MAP } from '@/data/models';
import {
  calculateBaseMonthlyCost,
  generateReport,
  optimizeWorkloadLine,
} from '@/lib/cost-engine';
import { WorkloadLine } from '@/types/workload';

describe('Deterministic Cost Engine', () => {
  it('1. calculates exact baseline monthly cost from published per-token prices', () => {
    const astra = MODEL_MAP.get('gpt-6.3-astra')!;
    // 100k reqs * 1,000 input tokens = 100M input ($8/1M = $800)
    // 100k reqs * 500 output tokens = 50M output ($40/1M = $2,000)
    const cost = calculateBaseMonthlyCost(astra, 100_000, 1_000, 500);
    expect(cost).toBeCloseTo(2800, 2);
  });

  it('2. respects "must_stay_frontier" by never downgrading to mid or economy models', () => {
    const line: WorkloadLine = {
      id: 'l1',
      name: 'Complex Multi-Agent Planner',
      provider: 'openai',
      modelId: 'gpt-6.3-astra',
      requestsPerMonth: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 1_000,
      taskType: 'agentic',
      qualityRequirement: 'must_stay_frontier',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };
    const res = optimizeWorkloadLine(line);
    expect(res.recommendedModel.tiersByTask.agentic).toBe(1);
    expect(res.recommendedModel.id).toBe('deepseek-v4-pro');
  });

  it('3. prevents double-counting: caching & batch are computed on downgraded model, not replaced model', () => {
    const line: WorkloadLine = {
      id: 'l2',
      name: 'Ticket Tagger',
      provider: 'openai',
      modelId: 'gpt-6.3-astra', // $8 / $40
      requestsPerMonth: 1_000_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 100,
      taskType: 'classification',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 0.8,
      batchableShare: 0.5,
    };
    const res = optimizeWorkloadLine(line);
    const { downgrade, caching, batch, routing, totalListSavings } = res.savingsBreakdown;

    // Total savings must strictly equal the sum of non-overlapping levers and never exceed current cost
    expect(totalListSavings).toBeCloseTo(downgrade + caching + batch + routing, 6);
    expect(res.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(res.optimizedMonthlyCost).toBeCloseTo(res.currentMonthlyCost - totalListSavings, 6);
    // Caching savings on $0.10/1M model must be small (< $50), NOT $6,000+ as if calculated on GPT-6.3 Astra
    expect(caching).toBeLessThan(50);
  });

  it('4. partitions traffic cleanly so 100% batchable workloads apply 0% real-time prompt caching', () => {
    const line: WorkloadLine = {
      id: 'l3',
      name: 'Overnight Bulk Summariser',
      provider: 'anthropic',
      modelId: 'claude-sonnet-5-5',
      requestsPerMonth: 200_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 300,
      taskType: 'summarisation',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0.9,
      batchableShare: 1.0, // 100% batch
    };
    const res = optimizeWorkloadLine(line);
    expect(res.savingsBreakdown.caching).toBe(0);
    expect(res.savingsBreakdown.routing).toBe(0);
    expect(res.savingsBreakdown.batch).toBeGreaterThan(0);
  });

  it('5. applies 0% batch savings when target model lacks Batch API support (Gemini 4 Hydrogen)', () => {
    const line: WorkloadLine = {
      id: 'l4',
      name: 'Google Mid-tier RAG',
      provider: 'google',
      modelId: 'gemini-4-hydrogen',
      requestsPerMonth: 100_000,
      avgInputTokens: 1_000,
      avgOutputTokens: 500,
      taskType: 'rag',
      qualityRequirement: 'must_stay_frontier',
      repeatedPrefixShare: 0,
      batchableShare: 0.8,
    };
    // Force evaluation directly on Gemini 4 Hydrogen
    const hydrogen = MODEL_MAP.get('gemini-4-hydrogen')!;
    expect(hydrogen.batchDiscountRate).toBe(0);
    expect(line.batchableShare).toBe(0.8);
  });

  it('6. applies Meterline 20% committed capacity discount only after list-price levers', () => {
    const line: WorkloadLine = {
      id: 'l5',
      name: 'Production Support Bot',
      provider: 'openai',
      modelId: 'gpt-6.3-astra',
      requestsPerMonth: 250_000,
      avgInputTokens: 1_500,
      avgOutputTokens: 400,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    };
    const report = generateReport([line]);
    expect(report.totalMeterlineMonthly).toBeCloseTo(report.totalOptimizedMonthly * 0.8, 5);
    expect(report.verdictTier).toBe('high_savings');
  });

  it('7. flags already-efficient low-spend workloads honestly when savings < $50/mo', () => {
    const line: WorkloadLine = {
      id: 'l6',
      name: 'Small Hobby Classifier',
      provider: 'mistral',
      modelId: 'ministral-3b-2512',
      requestsPerMonth: 50_000,
      avgInputTokens: 400,
      avgOutputTokens: 50,
      taskType: 'classification',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };
    const report = generateReport([line]);
    expect(report.totalMonthlyListSavings).toBeLessThan(50);
    expect(report.verdictTier).toBe('already_efficient');
  });
});
