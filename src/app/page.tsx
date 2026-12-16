'use client';

import React, { useMemo, useState } from 'react';
import { DEFAULT_WORKLOAD_LINES, WorkloadBuilder } from '@/components/WorkloadBuilder';
import { ResultsDashboard } from '@/components/ResultsDashboard';
import { generateReport } from '@/lib/cost-engine';
import { WorkloadLine } from '@/types/workload';

export default function HomePage() {
  const [activeLines, setActiveLines] = useState<WorkloadLine[]>(DEFAULT_WORKLOAD_LINES);
  const report = useMemo(() => generateReport(activeLines), [activeLines]);

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold tracking-wide text-white">
                TOKENTRIM
              </span>
              <span className="text-xs font-medium text-slate-500">
                Dec 2026 Verified Pricing · Deterministic Waterfall Engine
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              LLM API Cost-Audit &amp; Optimization Calculator
            </h1>
          </div>
          <p className="max-w-md text-xs text-slate-600">
            Zero double-counting: Model Downgrade → Prompt Caching → 24h Batching → Task Routing → Committed Discounts.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <WorkloadBuilder onCalculate={(lines) => setActiveLines(lines)} />
        <ResultsDashboard report={report} />
      </div>
    </main>
  );
}
