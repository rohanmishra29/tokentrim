import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getReport } from '@/lib/storage';
import { generateReport } from '@/lib/cost-engine';

const fmtUsd = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const saved = await getReport(id);
  if (!saved) {
    return { title: 'Report Not Found — TokenTrim' };
  }

  const report = generateReport(saved.lines);
  const pct =
    report.totalCurrentMonthly > 0
      ? Math.round(
          ((report.totalCurrentMonthly - report.totalMeterlineMonthly) /
            report.totalCurrentMonthly) *
            100
        )
      : 0;

  const title = `TokenTrim Audit: Save ${pct}% (${fmtUsd(report.totalCurrentMonthly)} -> ${fmtUsd(report.totalMeterlineMonthly)}/mo)`;
  const description = `Deterministic LLM cost audit across ${saved.lines.length} workload line${saved.lines.length === 1 ? '' : 's'}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

async function ReportContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saved = await getReport(id);
  if (!saved) notFound();

  const report = generateReport(saved.lines);
  const totalSavings = Math.max(
    0,
    report.totalCurrentMonthly - report.totalMeterlineMonthly
  );
  const pct =
    report.totalCurrentMonthly > 0
      ? Math.round((totalSavings / report.totalCurrentMonthly) * 100)
      : 0;

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            TokenTrim Shareable Report
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {saved.title || 'LLM API Cost Audit'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Snapshot created{' '}
            {new Date(saved.createdAt).toLocaleDateString('en-US', {
              dateStyle: 'medium',
            })}
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Run Your Own Audit
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Current Monthly</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {fmtUsd(report.totalCurrentMonthly)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Optimized (Meterline)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {fmtUsd(report.totalMeterlineMonthly)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-xs font-medium text-emerald-800">Estimated Savings</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900">
            {fmtUsd(totalSavings)} ({pct}%)
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Workload Line Breakdown ({report.lines.length})
        </h2>
        {report.lines.map((line, idx) => (
          <div
            key={line.line.id || `${line.line.name}-${idx}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-slate-900">{line.line.name}</h3>
              <span className="text-sm font-medium text-emerald-700">
                {fmtUsd(line.currentMonthlyCost)} -&gt; {fmtUsd(line.meterlineMonthlyCost)}/mo
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">{line.reason}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export default function SharedReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Loading shareable report...
          </div>
        }
      >
        <ReportContent params={params} />
      </Suspense>
    </main>
  );
}
