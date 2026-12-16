'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { AlertTriangle, Plus, Sparkles, Trash2, Calculator, RotateCcw } from 'lucide-react';
import { MODELS } from '@/data/models';
import { ProviderId, QualityRequirement, TaskType, WorkloadLine } from '@/types/workload';

const STORAGE_KEY = 'tokentrim_workload_lines_v1';

const PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'google', label: 'Google (Gemini)' },
  { id: 'mistral', label: 'Mistral' },
  { id: 'deepseek', label: 'DeepSeek' },
  { id: 'together', label: 'Together AI (Open-Weight)' },
];

const TASK_TYPES: { id: TaskType; label: string }[] = [
  { id: 'chat', label: 'Chat / Support Assistant' },
  { id: 'classification', label: 'Classification / Extraction' },
  { id: 'summarisation', label: 'Summarisation' },
  { id: 'code', label: 'Code Generation' },
  { id: 'rag', label: 'RAG / Knowledge Q&A' },
  { id: 'agentic', label: 'Agentic / Multi-step' },
];

const QUALITY_OPTIONS: { id: QualityRequirement; label: string }[] = [
  { id: 'must_stay_frontier', label: 'Must stay frontier' },
  { id: 'good_enough', label: 'Good enough is fine' },
  { id: 'cheapest_that_works', label: 'Cheapest that works' },
];

export const DEFAULT_WORKLOAD_LINES: WorkloadLine[] = [
  {
    id: 'line-default-1',
    name: 'Customer Support Chat Assistant',
    provider: 'openai',
    modelId: 'gpt-6.3-astra',
    requestsPerMonth: 40000,
    avgInputTokens: 1800,
    avgOutputTokens: 350,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    repeatedPrefixShare: 0.7,
    batchableShare: 0,
    inferredFields: [],
  },
  {
    id: 'line-default-2',
    name: 'Nightly Ticket Tagger',
    provider: 'openai',
    modelId: 'gpt-6.2-sol',
    requestsPerMonth: 200000,
    avgInputTokens: 900,
    avgOutputTokens: 120,
    taskType: 'classification',
    qualityRequirement: 'cheapest_that_works',
    repeatedPrefixShare: 0.4,
    batchableShare: 1.0,
    inferredFields: [],
  },
];

interface WorkloadBuilderProps {
  onCalculate: (lines: WorkloadLine[]) => void;
}

export function WorkloadBuilder({ onCalculate }: WorkloadBuilderProps) {
  const [lines, setLines] = useState<WorkloadLine[]>(DEFAULT_WORKLOAD_LINES);
  const [plainText, setPlainText] = useState(
    "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
  );
  const [isParsing, setIsParsing] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [bannerTone, setBannerTone] = useState<"warning" | "info">("info");
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => setLines(parsed));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, hydrated]);
  async function handleParsePlainEnglish() {
    if (!plainText.trim()) return;
    setIsParsing(true);
    setBannerMessage(null);
    try {
      const res = await fetch('/api/parse-workload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: plainText }),
      });
      const json = await res.json();
      if (json.fallback || !json.data?.lines) {
        setBannerTone('warning');
        setBannerMessage(json.message || 'AI parser unavailable. Use manual editor below.');
      } else {
        setLines(json.data.lines);
        setBannerTone('info');
        setBannerMessage(
          `Extracted ${json.data.lines.length} workload line(s). ${json.data.assumptionsNote ?? 'Review "Inferred" fields below before calculating.'}`
        );
      }
    } catch {
      setBannerTone('warning');
      setBannerMessage('Network error reaching AI parser. Falling back to manual form.');
    } finally {
      setIsParsing(false);
    }
  }

  function updateLine(id: string, patch: Partial<WorkloadLine>) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const keys = Object.keys(patch);
        return { ...l, ...patch, inferredFields: (l.inferredFields ?? []).filter((f) => !keys.includes(f)) };
      })
    );
  }

  function handleProviderChange(id: string, provider: ProviderId) {
    const first = MODELS.find((m) => m.provider === provider);
    if (first) updateLine(id, { provider, modelId: first.id });
  }

  function addLine() {
    const idx = lines.length + 1;
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}-${idx}`,
        name: `Workload Line #${idx}`,
        provider: 'openai',
        modelId: 'gpt-6.2-sol',
        requestsPerMonth: 50000,
        avgInputTokens: 1000,
        avgOutputTokens: 250,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixShare: 0.3,
        batchableShare: 0,
        inferredFields: [],
      },
    ]);
  }

  function removeLine(id: string) {
    if (lines.length > 1) setLines((prev) => prev.filter((l) => l.id !== id));
  }

  const isInferred = (line: WorkloadLine, field: string) => Boolean(line.inferredFields?.includes(field));

  return (
    <section aria-labelledby="workload-heading" className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Optional AI Intake
        </span>
        <h2 id="workload-heading" className="mt-1.5 text-lg font-semibold text-slate-900">
          1. Describe your LLM workload in plain English
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Describe your traffic and tasks below, or edit the manual workload lines directly.
        </p>
        <label htmlFor="plain-english-input" className="sr-only">Plain-English workload description</label>
        <textarea
          id="plain-english-input"
          rows={3}
          maxLength={1200}
          value={plainText}
          onChange={(e) => setPlainText(e.target.value)}
          className="mt-3 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">{plainText.length} / 1,200 chars</span>
          <button
            type="button"
            onClick={handleParsePlainEnglish}
            disabled={isParsing || !plainText.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {isParsing ? 'Extracting...' : 'Extract Workload Lines'}
          </button>
        </div>
        {bannerMessage && (
          <div role="status" className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3.5 text-sm ${bannerTone === 'warning' ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-indigo-200 bg-indigo-50 text-indigo-900'}`}>
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{bannerMessage}</p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">2. Review &amp; edit workload lines ({lines.length})</h2>
            <p className="text-sm text-slate-600">Persists automatically across reloads.</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLines(DEFAULT_WORKLOAD_LINES)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
            </button>
            <button type="button" onClick={addLine} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Line
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {lines.map((line, index) => {
            const pModels = MODELS.filter((m) => m.provider === line.provider);
            return (
              <div key={line.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex flex-1 items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">{index + 1}</span>
                    <input aria-label="Workload line name" type="text" value={line.name} onChange={(e) => updateLine(line.id, { name: e.target.value })} className="w-full max-w-md rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm font-medium text-slate-900" />
                  </div>
                  {lines.length > 1 && (
                    <button type="button" onClick={() => removeLine(line.id)} aria-label={`Remove ${line.name}`} className="rounded-md p-1.5 text-slate-500 hover:text-red-600">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label htmlFor={`prov-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Provider</span>
                      {isInferred(line, 'provider') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <select id={`prov-${line.id}`} value={line.provider} onChange={(e) => handleProviderChange(line.id, e.target.value as ProviderId)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900">
                      {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`mod-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Current Model</span>
                      {isInferred(line, 'modelId') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <select id={`mod-${line.id}`} value={line.modelId} onChange={(e) => updateLine(line.id, { modelId: e.target.value })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900">
                      {pModels.map((m) => <option key={m.id} value={m.id}>{m.name} (${m.inputPer1M}/${m.outputPer1M})</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`task-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Task Type</span>
                      {isInferred(line, 'taskType') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <select id={`task-${line.id}`} value={line.taskType} onChange={(e) => updateLine(line.id, { taskType: e.target.value as TaskType })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900">
                      {TASK_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`qual-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Quality Requirement</span>
                      {isInferred(line, 'qualityRequirement') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <select id={`qual-${line.id}`} value={line.qualityRequirement} onChange={(e) => updateLine(line.id, { qualityRequirement: e.target.value as QualityRequirement })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900">
                      {QUALITY_OPTIONS.map((q) => <option key={q.id} value={q.id}>{q.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`reqs-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Requests / Month</span>
                      {isInferred(line, 'requestsPerMonth') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <input id={`reqs-${line.id}`} type="number" min={1} value={line.requestsPerMonth} onChange={(e) => updateLine(line.id, { requestsPerMonth: Math.max(1, Number(e.target.value) || 1) })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900" />
                  </div>

                  <div>
                    <label htmlFor={`in-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Avg Input Tokens</span>
                      {isInferred(line, 'avgInputTokens') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <input id={`in-${line.id}`} type="number" min={1} value={line.avgInputTokens} onChange={(e) => updateLine(line.id, { avgInputTokens: Math.max(1, Number(e.target.value) || 1) })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900" />
                  </div>

                  <div>
                    <label htmlFor={`out-${line.id}`} className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Avg Output Tokens</span>
                      {isInferred(line, 'avgOutputTokens') && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Inferred</span>}
                    </label>
                    <input id={`out-${line.id}`} type="number" min={1} value={line.avgOutputTokens} onChange={(e) => updateLine(line.id, { avgOutputTokens: Math.max(1, Number(e.target.value) || 1) })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900" />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`pre-${line.id}`} className="block text-xs font-medium text-slate-700">Cached Prefix %</label>
                      <input id={`pre-${line.id}`} type="number" min={0} max={100} value={Math.round(line.repeatedPrefixShare * 100)} onChange={(e) => updateLine(line.id, { repeatedPrefixShare: Math.min(1, Math.max(0, (Number(e.target.value) || 0) / 100)) })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900" />
                    </div>
                    <div>
                      <label htmlFor={`bat-${line.id}`} className="block text-xs font-medium text-slate-700">24h Batch %</label>
                      <input id={`bat-${line.id}`} type="number" min={0} max={100} value={Math.round(line.batchableShare * 100)} onChange={(e) => updateLine(line.id, { batchableShare: Math.min(1, Math.max(0, (Number(e.target.value) || 0) / 100)) })} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => onCalculate(lines)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Calculate Savings Audit
          </button>
        </div>
      </div>
    </section>
  );
}
