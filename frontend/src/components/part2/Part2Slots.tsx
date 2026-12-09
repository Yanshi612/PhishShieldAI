import { BarChart3, History, Sparkles } from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import type { ScanResult } from '../../types/scanner';

/**
 * Part 2 Integration Slot: Threat Explainability
 * ----------------------------------------------
 * `result.reasons` is already populated from POST /analyze (`reasons: string[]`).
 * Part 2 can replace this placeholder with the full rule/ML reason breakdown UI
 * without modifying VerdictCard.tsx or ScannerContext.tsx.
 */
export function ExplainabilitySlot({ result }: { result: ScanResult }) {
  return (
    <div
      data-part2-slot="threat-explainability"
      className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-700/80 bg-[#0B0F17]/60 px-3.5 py-2.5 text-xs text-slate-400"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
        <span>
          Threat Explainability module slot ({result.reasons.length} backend signal
          {result.reasons.length === 1 ? '' : 's'} captured)
        </span>
      </div>
      <span className="shrink-0 rounded border border-slate-700 bg-slate-800/70 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
        Part 2
      </span>
    </div>
  );
}

/**
 * Part 2 Integration Slot: Scan History Tab
 * -----------------------------------------
 * `scanHistory`, `clearHistory`, and `selectHistoryItem` are already exposed
 * via `useScanner()`. Part 2 can implement the full history table/log here.
 */
export function HistoryViewSlot() {
  const { scanHistory, setActiveTab } = useScanner();

  return (
    <section
      data-part2-slot="scan-history"
      className="rounded-2xl border border-dashed border-slate-700/80 bg-[#111827] p-8 text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
        <History className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-semibold text-slate-100">Scan History Workspace (Part 2)</h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
        This tab is wired into <code className="font-mono text-cyan-300">ScannerContext</code>.{' '}
        {scanHistory.length} scan{scanHistory.length === 1 ? '' : 's'} recorded in the current
        session, ready for Part 2 history table rendering.
      </p>
      <button
        type="button"
        onClick={() => setActiveTab('scanner')}
        className="mt-5 inline-flex items-center rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20"
      >
        Return to Live Scanner
      </button>
    </section>
  );
}

/**
 * Part 2 Integration Slot: Summary Stats & Analytics
 * --------------------------------------------------
 * `scanHistory` in `useScanner()` holds all verdicts, scores, and timestamps
 * needed to render KPI summary cards and threat distribution charts in Part 2.
 */
export function SummaryStatsSlot() {
  const { scanHistory, setActiveTab } = useScanner();

  return (
    <section
      data-part2-slot="summary-stats"
      className="rounded-2xl border border-dashed border-slate-700/80 bg-[#111827] p-8 text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
        <BarChart3 className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-semibold text-slate-100">Summary Stats & Telemetry (Part 2)</h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
        Integration slot ready for Part 2 threat metrics and breakdown charts across{' '}
        {scanHistory.length} captured session scan{scanHistory.length === 1 ? '' : 's'}.
      </p>
      <button
        type="button"
        onClick={() => setActiveTab('scanner')}
        className="mt-5 inline-flex items-center rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20"
      >
        Return to Live Scanner
      </button>
    </section>
  );
}
