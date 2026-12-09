import { Clock, Globe, Mail, Radar, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import type { DisplayVerdict } from '../../types/scanner';
import { ExplainabilitySlot } from '../part2/Part2Slots';

interface VerdictTheme {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  glow: string;
  stroke: string;
  barBg: string;
  tierLabel: string;
  summary: string;
}

const VERDICT_THEMES: Record<DisplayVerdict, VerdictTheme> = {
  Safe: {
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/40',
    glow: 'shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    stroke: '#10B981',
    barBg: 'bg-emerald-500',
    tierLabel: 'Low Threat Risk',
    summary: 'No high-risk phishing indicators or structural anomalies triggered.',
  },
  Suspicious: {
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/40',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.14)]',
    stroke: '#F59E0B',
    barBg: 'bg-amber-500',
    tierLabel: 'Elevated Risk — Proceed With Caution',
    summary: 'Heuristic rules or ML classifier flagged suspicious characteristics.',
  },
  Phishing: {
    badgeBg: 'bg-rose-500/15',
    badgeText: 'text-rose-300',
    badgeBorder: 'border-rose-500/45',
    glow: 'shadow-[0_0_35px_rgba(239,68,68,0.18)]',
    stroke: '#EF4444',
    barBg: 'bg-rose-500',
    tierLabel: 'Critical Threat — Do Not Trust',
    summary: 'Strong phishing signals detected across heuristic and ML layers.',
  },
};

function RiskGauge({ score, stroke }: { score: number; stroke: string }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 136 136" aria-hidden="true">
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke="#1E293B"
          strokeWidth="10"
        />
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-extrabold tracking-tight text-slate-50">
          {clamped}%
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
          Risk Score
        </span>
      </div>
    </div>
  );
}

export function VerdictCard() {
  const { currentResult, isScanning } = useScanner();

  if (!currentResult) {
    return (
      <section
        aria-labelledby="verdict-standby-heading"
        className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#111827] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-6"
      >
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
            <Radar className={`h-7 w-7 ${isScanning ? 'animate-spin' : ''}`} />
          </div>
          <h2 id="verdict-standby-heading" className="text-lg font-semibold text-slate-100">
            {isScanning ? 'Analyzing Target Telemetry...' : 'Awaiting Target Telemetry'}
          </h2>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
            Submit a URL or message payload—or click a quick test sample—to inspect the live
            Verdict classification and Risk Confidence gauge.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-3 text-center font-mono text-[11px]">
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-2 py-2">
            <div className="font-semibold text-emerald-400">0–24%</div>
            <div className="text-slate-400">Safe</div>
          </div>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-2 py-2">
            <div className="font-semibold text-amber-400">25–64%</div>
            <div className="text-slate-400">Suspicious</div>
          </div>
          <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 px-2 py-2">
            <div className="font-semibold text-rose-400">65–100%</div>
            <div className="text-slate-400">Phishing</div>
          </div>
        </div>
      </section>
    );
  }

  const theme = VERDICT_THEMES[currentResult.verdict];
  const VerdictIcon =
    currentResult.verdict === 'Safe'
      ? ShieldCheck
      : currentResult.verdict === 'Suspicious'
        ? ShieldAlert
        : ShieldX;

  return (
    <section
      aria-labelledby="verdict-heading"
      className={`flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#111827] p-5 transition-shadow sm:p-6 ${theme.glow}`}
    >
      {/* Top Verdict Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
            Detection Verdict
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              id="verdict-heading"
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-bold tracking-wide uppercase ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
            >
              <VerdictIcon className="h-4 w-4" />
              <span>{currentResult.verdict}</span>
            </div>
            {currentResult.rawStatus !== currentResult.verdict && (
              <span className="rounded-md border border-slate-700 bg-[#0B0F17] px-2 py-1 font-mono text-[11px] text-slate-300">
                API: {currentResult.rawStatus}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B0F17] px-2 py-1">
            {currentResult.isUrl ? (
              <Globe className="h-3 w-3 text-cyan-400" />
            ) : (
              <Mail className="h-3 w-3 text-cyan-400" />
            )}
            <span>{currentResult.isUrl ? 'URL' : 'TEXT'}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B0F17] px-2 py-1">
            <Clock className="h-3 w-3 text-slate-500" />
            <span>{currentResult.latencyMs}ms</span>
          </span>
        </div>
      </div>

      {/* Gauge + Tier Summary */}
      <div className="flex flex-col items-center gap-5 rounded-xl border border-slate-800/80 bg-[#0B0F17] p-4 sm:flex-row">
        <RiskGauge score={currentResult.riskScore} stroke={theme.stroke} />

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div>
            <p className={`text-sm font-semibold ${theme.badgeText}`}>{theme.tierLabel}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{theme.summary}</p>
          </div>

          {/* Linear Threshold Meter */}
          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out ${theme.barBg}`}
                style={{ width: `${currentResult.riskScore}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>0% Safe</span>
              <span>25% Suspicious</span>
              <span>65% Phishing</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scanned Target Readout */}
      <div className="space-y-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          Analyzed Target
        </span>
        <p className="line-clamp-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs break-all text-slate-300">
          {currentResult.target}
        </p>
      </div>

      {/* Part 2 Integration Hook: Threat Explainability */}
      <ExplainabilitySlot result={currentResult} />
    </section>
  );
}
