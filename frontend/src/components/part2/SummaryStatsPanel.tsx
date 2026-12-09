import { useMemo } from 'react';
import { ArrowUpRight, BarChart3, Globe, Mail, ShieldAlert } from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import { computeScannerMetrics } from '../../utils/signalClassifier';
import { SummaryStatsBar } from '../analytics/SummaryStatsBar';

export function SummaryStatsPanel() {
  const { scanHistory, setActiveTab } = useScanner();
  const metrics = computeScannerMetrics(scanHistory);

  const topSignals = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of scanHistory) {
      for (const reason of item.reasons) {
        counts.set(reason, (counts.get(reason) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [scanHistory]);

  const pct = (value: number) =>
    metrics.totalScanned > 0 ? Math.round((value / metrics.totalScanned) * 100) : 0;

  return (
    <div className="space-y-6">
      <SummaryStatsBar />

      {metrics.totalScanned === 0 ? (
        <section className="rounded-2xl border border-slate-800/90 bg-[#111827] p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-100">No Telemetry Data Yet</h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            Run one or more scans in the Live Scanner to populate verdict distribution, payload
            ratios, and recurring backend signals.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('scanner')}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <span>Run First Scan</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Verdict Distribution */}
          <section className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#111827] p-5 lg:col-span-6">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              Verdict Distribution
            </h2>

            <div className="space-y-3">
              {[
                {
                  label: 'Safe',
                  count: metrics.safeCount,
                  percent: pct(metrics.safeCount),
                  barClass: 'bg-emerald-500',
                  textClass: 'text-emerald-400',
                },
                {
                  label: 'Suspicious',
                  count: metrics.suspiciousCount,
                  percent: pct(metrics.suspiciousCount),
                  barClass: 'bg-amber-500',
                  textClass: 'text-amber-400',
                },
                {
                  label: 'Phishing',
                  count: metrics.phishingCount,
                  percent: pct(metrics.phishingCount),
                  barClass: 'bg-rose-500',
                  textClass: 'text-rose-400',
                },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className={row.textClass}>{row.label}</span>
                    <span className="text-slate-300">
                      {row.count} ({row.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0F17]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${row.barClass}`}
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-4">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
                <Globe className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="font-mono text-sm font-bold text-slate-100">
                    {metrics.urlCount}
                  </div>
                  <div className="text-[11px] text-slate-400">URL Scans</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
                <Mail className="h-4 w-4 text-cyan-400" />
                <div>
                  <div className="font-mono text-sm font-bold text-slate-100">
                    {metrics.textCount}
                  </div>
                  <div className="text-[11px] text-slate-400">Email / Text Scans</div>
                </div>
              </div>
            </div>
          </section>

          {/* Recurring Backend Signals */}
          <section className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#111827] p-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Top Triggered Backend Signals
              </h2>
              <ShieldAlert className="h-4 w-4 text-cyan-400" />
            </div>

            <ul className="space-y-2">
              {topSignals.map(([reason, count]) => (
                <li
                  key={reason}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-xs"
                >
                  <span className="leading-relaxed text-slate-200">{reason}</span>
                  <span className="shrink-0 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                    {count}x
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
