import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { ScanResult } from '../../types/scanner';
import {
  classifySignal,
  getVerdictExplanation,
  type SignalSeverity,
} from '../../utils/signalClassifier';

const SEVERITY_STYLES: Record<
  SignalSeverity,
  {
    chip: string;
    rowBorder: string;
    iconColor: string;
  }
> = {
  positive: {
    chip: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    rowBorder: 'border-emerald-500/20 bg-emerald-500/[0.04]',
    iconColor: 'text-emerald-400',
  },
  low: {
    chip: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    rowBorder: 'border-slate-800 bg-[#0B0F17]',
    iconColor: 'text-cyan-400',
  },
  medium: {
    chip: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    rowBorder: 'border-amber-500/20 bg-amber-500/[0.04]',
    iconColor: 'text-amber-400',
  },
  high: {
    chip: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
    rowBorder: 'border-rose-500/25 bg-rose-500/[0.05]',
    iconColor: 'text-rose-400',
  },
};

function SignalIcon({ severity, className }: { severity: SignalSeverity; className: string }) {
  if (severity === 'positive') return <CheckCircle2 className={className} />;
  if (severity === 'low') return <Info className={className} />;
  if (severity === 'medium') return <AlertTriangle className={className} />;
  return <AlertOctagon className={className} />;
}

export function ThreatExplainabilityPanel({ result }: { result: ScanResult }) {
  const signals = result.reasons.map(classifySignal);
  const summary = getVerdictExplanation(result);

  const summaryBorder =
    result.verdict === 'Safe'
      ? 'border-l-emerald-500 bg-emerald-500/5 text-emerald-100'
      : result.verdict === 'Suspicious'
        ? 'border-l-amber-500 bg-amber-500/5 text-amber-100'
        : 'border-l-rose-500 bg-rose-500/5 text-rose-100';

  return (
    <div className="space-y-3 border-t border-slate-800/80 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-400" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
            Threat Explainability &amp; Signals
          </h3>
        </div>
        <span className="rounded-full border border-slate-700 bg-[#0B0F17] px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
          {signals.length} signal{signals.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Verdict Summary Callout */}
      <div className={`rounded-r-xl border border-slate-800 border-l-4 px-3.5 py-2.5 text-xs leading-relaxed ${summaryBorder}`}>
        {summary}
      </div>

      {/* Individual Signals from Backend `reasons[]` */}
      {signals.length > 0 ? (
        <ul className="space-y-2" aria-label="Detected threat signals">
          {signals.map((signal, index) => {
            const style = SEVERITY_STYLES[signal.severity];
            return (
              <li
                key={`${index}-${signal.rawReason}`}
                className={`flex flex-col gap-1.5 rounded-xl border px-3.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3 ${style.rowBorder}`}
              >
                <div className="flex items-start gap-2.5">
                  <SignalIcon severity={signal.severity} className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
                  <span className="text-xs leading-relaxed text-slate-200">{signal.rawReason}</span>
                </div>
                <span
                  className={`self-start shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${style.chip}`}
                >
                  {signal.category}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>No specific risk triggers were returned by the backend for this target.</span>
        </div>
      )}
    </div>
  );
}
