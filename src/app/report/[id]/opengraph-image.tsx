import { ImageResponse } from 'next/og';
import { getReport } from '@/lib/storage';
import { generateReport } from '@/lib/cost-engine';

export const alt = 'TokenTrim LLM Cost Audit Report';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const fmtUsd = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const saved = await getReport(id);

  let currentSpend = '—';
  let optimizedSpend = '—';
  let savingsPct = '—';
  let lineCount = 0;

  if (saved) {
    const report = generateReport(saved.lines);
    currentSpend = fmtUsd(report.totalCurrentMonthly);
    optimizedSpend = fmtUsd(report.totalMeterlineMonthly);
    const pct =
      report.totalCurrentMonthly > 0
        ? Math.round(
            ((report.totalCurrentMonthly - report.totalMeterlineMonthly) /
              report.totalCurrentMonthly) *
              100
          )
        : 0;
    savingsPct = `${pct}%`;
    lineCount = saved.lines.length;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0f172a',
          color: '#f8fafc',
          padding: '64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#818cf8' }}>
            TokenTrim by Meterline
          </div>
          <div style={{ fontSize: 22, color: '#94a3b8' }}>
            Shareable Cost Audit
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.1 }}>
            {saved ? `Projected Savings: ${savingsPct}` : 'Report Not Found'}
          </div>
          <div style={{ fontSize: 26, color: '#cbd5e1' }}>
            {saved
              ? `${lineCount} workload line${lineCount === 1 ? '' : 's'} analyzed with deterministic waterfall optimization`
              : 'Run a fresh audit at TokenTrim.'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 20, color: '#94a3b8' }}>Current Monthly</div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{currentSpend}/mo</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 20, color: '#34d399' }}>With Meterline</div>
            <div style={{ fontSize: 44, fontWeight: 700, color: '#34d399' }}>
              {optimizedSpend}/mo
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
