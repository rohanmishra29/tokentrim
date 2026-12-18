'use client';

import React, { useState } from 'react';
import { ArrowDownRight, CheckCircle2, PhoneCall, BellRing } from 'lucide-react';
import { ReportSummary } from '@/lib/cost-engine';

interface ResultsDashboardProps {
  report: ReportSummary;
}

const fmtUsd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });

export function ResultsDashboard({ report }: ResultsDashboardProps) {
  const [alertEmail, setAlertEmail] = useState('');
  const [alertSaved, setAlertSaved] = useState(false);
  const [alertError, setAlertError] = useState<string | null>(null);
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [honeyWebsite, setHoneyWebsite] = useState("");

  const {
    totalCurrentMonthly,
    totalMeterlineMonthly,
    totalMonthlyWithMeterline,
    totalAnnualWithMeterline,
    totalMonthlyListSavings,
    leverTotals,
    verdictTier,
  } = report;

  const savingsPct =
    totalCurrentMonthly > 0
      ? Math.round((totalMonthlyWithMeterline / totalCurrentMonthly) * 100)
      : 0;

  const levers = [
    { label: '1. Model Downgrade', value: leverTotals.downgrade, color: 'bg-indigo-600' },
    { label: '2. Prompt Caching', value: leverTotals.caching, color: 'bg-sky-500' },
    { label: '3. 24h Batch API', value: leverTotals.batch, color: 'bg-emerald-500' },
    { label: '4. Economy Routing', value: leverTotals.routing, color: 'bg-amber-500' },
    { label: '5. Meterline 20% Commit', value: leverTotals.meterlineCommitted, color: 'bg-violet-600' },
  ];

  const maxLever = Math.max(...levers.map((l) => l.value), 1);
  const isHighSpend = totalCurrentMonthly >= 1000;
  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="results-heading" className="text-lg font-semibold text-slate-900">
            3. Deterministic Cost Audit &amp; Waterfall Savings
          </h2>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {verdictTier === 'high_savings' ? 'High Savings Opportunity' : verdictTier === 'moderate_savings' ? 'Moderate Savings' : 'Already Efficient'} · {savingsPct}% off
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Current Monthly Spend</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{fmtUsd(totalCurrentMonthly)}</p>
            <p className="mt-0.5 text-xs text-slate-500">{fmtUsd(totalCurrentMonthly * 12)} / year</p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">Estimated Monthly Savings</p>
            <p className="mt-1 flex items-center gap-1 text-2xl font-bold text-emerald-700">
              <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
              {fmtUsd(totalMonthlyWithMeterline)}
            </p>
            <p className="mt-0.5 text-xs text-emerald-700">
              {fmtUsd(totalAnnualWithMeterline)}/yr ({fmtUsd(totalMonthlyListSavings)}/mo at list prices)
            </p>
          </div>
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-800">Optimized Monthly Run-Rate</p>
            <p className="mt-1 text-2xl font-bold text-indigo-900">{fmtUsd(totalMeterlineMonthly)}</p>
            <p className="mt-0.5 text-xs text-indigo-700">Sequential waterfall (zero double-counting)</p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-800">Waterfall Contribution by Optimization Lever</h3>
          <div className="mt-3 space-y-3">
            {levers.map((lever) => {
              const widthPct = Math.max(2, Math.round((lever.value / maxLever) * 100));
              return (
                <div key={lever.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{lever.label}</span>
                    <span>{fmtUsd(lever.value)} / mo</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${lever.color}`} style={{ width: `${lever.value > 0 ? widthPct : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Per-line breakdown cards + Top 3 model options */}
      <div className="space-y-4">
        {report.lines.map((res, idx) => (
          <div key={res.line.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-semibold text-slate-900">{res.line.name || `Line ${idx + 1}`}</h3>
                <p className="text-xs text-slate-500">
                  Current: {res.currentModel.name} → Recommended: {res.recommendedModel.name}
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-emerald-700">Save {fmtUsd(res.savingsBreakdown.totalWithMeterline)}/mo</span>
                <p className="text-xs text-slate-500">{fmtUsd(res.currentMonthlyCost)} → {fmtUsd(res.meterlineMonthlyCost)}</p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
              <div className="rounded bg-slate-50 p-2"><span className="block text-slate-500">Downgrade</span><strong>{fmtUsd(res.savingsBreakdown.downgrade)}</strong></div>
              <div className="rounded bg-slate-50 p-2"><span className="block text-slate-500">Caching</span><strong>{fmtUsd(res.savingsBreakdown.caching)}</strong></div>
              <div className="rounded bg-slate-50 p-2"><span className="block text-slate-500">Batching</span><strong>{fmtUsd(res.savingsBreakdown.batch)}</strong></div>
              <div className="rounded bg-slate-50 p-2"><span className="block text-slate-500">Routing</span><strong>{fmtUsd(res.savingsBreakdown.routing)}</strong></div>
              <div className="rounded bg-slate-50 p-2"><span className="block text-slate-500">Meterline 20%</span><strong>{fmtUsd(res.savingsBreakdown.meterlineCommitted)}</strong></div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{res.reason}</span>
            </p>

            {res.topThreeOptions.length > 0 && (
              <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-700">Top 3 Eligible Models for This Line</p>
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="py-1 pr-3">Model</th>
                      <th className="py-1 pr-3">Provider</th>
                      <th className="py-1 pr-3">Optimized / Mo</th>
                      <th className="py-1">With Meterline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {res.topThreeOptions.map((opt) => (
                      <tr key={opt.model.id}>
                        <td className="py-1.5 pr-3 font-medium text-slate-900">{opt.model.name}</td>
                        <td className="py-1.5 pr-3 text-slate-600">{opt.model.providerName}</td>
                        <td className="py-1.5 pr-3 text-slate-700">{fmtUsd(opt.monthlyCost)}</td>
                        <td className="py-1.5 font-medium text-emerald-700">{fmtUsd(opt.monthlyCost * 0.8)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Conditional CTA based on spend tier */}
      {isHighSpend ? (
        <div className="rounded-xl border border-indigo-200 bg-indigo-950 p-6 text-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-900 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" /> High-Spend Architecture Review
              </span>
              <h3 className="mt-2 text-lg font-semibold">Spending {fmtUsd(totalCurrentMonthly)}/mo? Validate these savings with Meterline.</h3>
              <p className="mt-1 text-sm text-indigo-200">
                Book a 15-minute engineering walkthrough to verify prompt-caching hit rates and committed-use discounts on your real traffic.
              </p>
            </div>
            <a href="mailto:audit@meterline.dev?subject=TokenTrim%20LLM%20Spend%20Audit" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-950 hover:bg-indigo-50">
              Book Free Audit Call
            </a>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <BellRing className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> Under $1,000/mo Run-Rate
              </span>
              <h3 className="mt-1 text-base font-semibold text-slate-900">Get notified when provider token prices drop</h3>
              <p className="mt-0.5 text-xs text-slate-600">
                At your current spend, self-serve optimization beats an engineering call. Leave an email for verified pricing-table updates only.
              </p>
            </div>
            {alertSaved ? (
              <p className="text-xs font-semibold text-emerald-700">Subscribed to pricing updates.</p>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!alertEmail.trim()) return;
                setAlertSubmitting(true);
                setAlertError(null);
                try {
                  const res = await fetch("/api/leads", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      email: alertEmail.trim(),
                      leadType: "price_alert",
                      monthlySpendUsd: totalCurrentMonthly,
                      website: honeyWebsite,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setAlertError(data.error || "Could not save alert right now.");
                  } else {
                    setAlertSaved(true);
                  }
                } catch {
                  setAlertError("Network error. Please try again.");
                } finally {
                  setAlertSubmitting(false);
                }
              }} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input type="text" tabIndex={-1} autoComplete="off" value={honeyWebsite} onChange={(e) => setHoneyWebsite(e.target.value)} aria-hidden="true" className="hidden" />
                <label htmlFor="price-alert-email" className="sr-only">Email for price alerts</label>
                <input id="price-alert-email" type="email" required value={alertEmail} onChange={(e) => setAlertEmail(e.target.value)} placeholder="you@company.com" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900" />
                <button type="submit" disabled={alertSubmitting} className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60">{alertSubmitting ? "Saving..." : "Notify Me"}</button>
                {alertError && <p className="text-xs text-rose-600">{alertError}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
