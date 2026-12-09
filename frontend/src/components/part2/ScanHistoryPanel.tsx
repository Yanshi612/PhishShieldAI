import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Globe,
  History,
  Mail,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Trash2,
  X,
} from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import type { DisplayVerdict, ScanResult } from '../../types/scanner';
import { formatScanTimestamp } from '../../utils/signalClassifier';
import { ThreatExplainabilityPanel } from './ThreatExplainabilityPanel';

type StatusFilter = 'All' | DisplayVerdict;

const FILTER_OPTIONS: StatusFilter[] = ['All', 'Safe', 'Suspicious', 'Phishing'];

const VERDICT_BADGE_CLASS: Record<DisplayVerdict, string> = {
  Safe: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
  Suspicious: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  Phishing: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
};

function VerdictSmallIcon({ verdict }: { verdict: DisplayVerdict }) {
  if (verdict === 'Safe') return <ShieldCheck className="h-3.5 w-3.5" />;
  if (verdict === 'Suspicious') return <ShieldAlert className="h-3.5 w-3.5" />;
  return <ShieldX className="h-3.5 w-3.5" />;
}

export function ScanHistoryPanel() {
  const { scanHistory, clearHistory, selectHistoryItem, setActiveTab } = useScanner();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      All: scanHistory.length,
      Safe: 0,
      Suspicious: 0,
      Phishing: 0,
    };
    for (const item of scanHistory) {
      map[item.verdict] += 1;
    }
    return map;
  }, [scanHistory]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scanHistory.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.verdict === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.target.toLowerCase().includes(q) ||
        item.verdict.toLowerCase().includes(q) ||
        item.rawStatus.toLowerCase().includes(q) ||
        item.reasons.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [scanHistory, searchQuery, statusFilter]);

  const inspectedItem: ScanResult | null = useMemo(() => {
    if (filteredHistory.length === 0) return null;
    if (selectedId) {
      const found = filteredHistory.find((item) => item.id === selectedId);
      if (found) return found;
    }
    return filteredHistory[0];
  }, [filteredHistory, selectedId]);

  if (scanHistory.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-800/90 bg-[#111827] p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
          <History className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-100">No Scans Logged Yet</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
          Run a URL or email scan from the Live Scanner tab. Every completed check is automatically
          recorded here for filtering, search, and signal inspection.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('scanner')}
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <span>Go to Live Scanner</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar: Search, Filter Pills, Clear */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#111827] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scanned URLs, messages, or signal reasons..."
              aria-label="Search scan history"
              className="w-full rounded-xl border border-slate-700/80 bg-[#0B0F17] py-2.5 pr-9 pl-10 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by verdict">
              {FILTER_OPTIONS.map((option) => {
                const active = statusFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatusFilter(option)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      active
                        ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{option}</span>
                    <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {counts[option]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Log</span>
            </button>
          </div>
        </div>
      </section>

      {/* Master-Detail History Grid */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111827] p-8 text-center">
          <p className="text-sm font-medium text-slate-200">No scans match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('All');
            }}
            className="mt-3 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Scan List */}
          <section
            aria-label="Recent scans list"
            className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#111827] p-4 lg:col-span-7"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Recent Scans ({filteredHistory.length})
              </h2>
              <span className="text-[11px] text-slate-500">Click an entry to inspect signals</span>
            </div>

            <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {filteredHistory.map((item) => {
                const isSelected = inspectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-cyan-500/50 bg-cyan-500/[0.07] shadow-[0_0_20px_rgba(6,182,212,0.08)]'
                        : 'border-slate-800 bg-[#0B0F17] hover:border-slate-700 hover:bg-[#0B0F17]/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase ${VERDICT_BADGE_CLASS[item.verdict]}`}
                        >
                          <VerdictSmallIcon verdict={item.verdict} />
                          <span>{item.verdict}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                          {item.isUrl ? (
                            <Globe className="h-3 w-3 text-cyan-400" />
                          ) : (
                            <Mail className="h-3 w-3 text-cyan-400" />
                          )}
                          <span>{item.isUrl ? 'URL' : 'TEXT'}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 font-mono text-xs">
                        <span className="font-bold text-slate-100">{item.riskScore}%</span>
                        <span className="text-[11px] text-slate-500">
                          {formatScanTimestamp(item.scannedAt)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 truncate font-mono text-xs text-slate-300">{item.target}</p>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {item.reasons.length} signal{item.reasons.length === 1 ? '' : 's'}
                      </span>
                      <span className="font-mono">{item.latencyMs}ms</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right: Selected Scan Inspector */}
          {inspectedItem && (
            <section
              aria-label="Selected scan details"
              className="flex flex-col gap-4 rounded-2xl border border-slate-800/90 bg-[#111827] p-5 lg:col-span-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Scan Inspector
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold uppercase ${VERDICT_BADGE_CLASS[inspectedItem.verdict]}`}
                    >
                      <VerdictSmallIcon verdict={inspectedItem.verdict} />
                      <span>{inspectedItem.verdict}</span>
                    </span>
                    <span className="font-mono text-lg font-bold text-slate-100">
                      {inspectedItem.riskScore}%
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => selectHistoryItem(inspectedItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <span>Load in Scanner</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-1.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                  <span>{inspectedItem.isUrl ? 'URL Payload' : 'Email / Text Payload'}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatScanTimestamp(inspectedItem.scannedAt)} · {inspectedItem.latencyMs}ms
                  </span>
                </div>
                <p className="font-mono text-xs leading-relaxed break-all text-slate-200">
                  {inspectedItem.target}
                </p>
              </div>

              <ThreatExplainabilityPanel result={inspectedItem} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
