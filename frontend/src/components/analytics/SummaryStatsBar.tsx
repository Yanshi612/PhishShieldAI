import { Activity, Gauge, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import { computeScannerMetrics } from '../../utils/signalClassifier';

export function SummaryStatsBar() {
  const { scanHistory } = useScanner();
  const metrics = computeScannerMetrics(scanHistory);

  const avgRiskColor =
    metrics.totalScanned === 0
      ? 'text-slate-300'
      : metrics.averageRiskScore >= 65
        ? 'text-rose-400'
        : metrics.averageRiskScore >= 25
          ? 'text-amber-400'
          : 'text-emerald-400';

  return (
    <section aria-label="Live scan summary statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-800/90 bg-[#111827] px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Total Scanned
          </span>
          <Activity className="h-4 w-4 text-cyan-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-bold text-slate-50">{metrics.totalScanned}</span>
          <span className="text-[11px] text-slate-500">
            {metrics.urlCount} URL · {metrics.textCount} Text
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800/90 bg-[#111827] px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Threats Detected
          </span>
          <ShieldAlert className="h-4 w-4 text-rose-400" />
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="font-mono text-2xl font-bold text-rose-400">
            {metrics.threatsDetected}
          </span>
          <span className="text-[11px] text-slate-500">
            {metrics.phishingCount} Phishing · {metrics.suspiciousCount} Suspicious
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800/90 bg-[#111827] px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Safe Count
          </span>
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-bold text-emerald-400">
            {metrics.safeCount}
          </span>
          <span className="text-[11px] text-slate-500">
            {metrics.totalScanned > 0
              ? `${Math.round((metrics.safeCount / metrics.totalScanned) * 100)}% clean`
              : 'No scans yet'}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800/90 bg-[#111827] px-4 py-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Avg Risk Score
          </span>
          <Gauge className="h-4 w-4 text-cyan-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className={`font-mono text-2xl font-bold ${avgRiskColor}`}>
            {metrics.averageRiskScore}%
          </span>
          <span className="text-[11px] text-slate-500">Session mean</span>
        </div>
      </div>
    </section>
  );
}
