import { Activity, BarChart3, History, RefreshCw, Shield, WifiOff } from 'lucide-react';
import { useScanner } from '../../hooks/useScanner';
import type { ActiveNavTab } from '../../types/scanner';

const NAV_ITEMS: Array<{
  id: ActiveNavTab;
  label: string;
  partBadge?: string;
}> = [
  { id: 'scanner', label: 'Live Scanner' },
  { id: 'history', label: 'Scan History', partBadge: 'Part 2' },
  { id: 'analytics', label: 'Summary Stats', partBadge: 'Part 2' },
];

export function Navbar() {
  const { activeTab, setActiveTab, backendHealth, refreshHealth, scanHistory } = useScanner();

  const statusStyles = {
    online: {
      container: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.9)]',
      label: 'Engine Online',
    },
    checking: {
      container: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      dot: 'bg-amber-400 animate-pulse',
      label: 'Connecting...',
    },
    offline: {
      container: 'border-rose-500/35 bg-rose-500/10 text-rose-300',
      dot: 'bg-rose-500',
      label: 'Engine Offline',
    },
  }[backendHealth.state];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B0F17]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => setActiveTab('scanner')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.18)] transition group-hover:border-cyan-400/60">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-100 sm:text-lg">
                PhishShield <span className="text-cyan-400">AI</span>
              </span>
              <span className="hidden rounded border border-cyan-500/25 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-cyan-300 sm:inline-block">
                Dark Protocol
              </span>
            </div>
            <p className="text-xs text-slate-400">Hybrid Phishing Defense Console</p>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1 sm:order-2 sm:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon =
              item.id === 'scanner'
                ? Activity
                : item.id === 'history'
                  ? History
                  : BarChart3;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:flex-initial sm:text-sm ${
                  isActive
                    ? 'border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 shadow-sm'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id === 'history' && scanHistory.length > 0 && (
                  <span className="rounded-full bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                    {scanHistory.length}
                  </span>
                )}
                {item.partBadge && !(item.id === 'history' && scanHistory.length > 0) && (
                  <span className="hidden rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-500 md:inline-block">
                    {item.partBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Backend Health Indicator */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <div
            title={backendHealth.message}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs font-medium ${statusStyles.container}`}
          >
            {backendHealth.state === 'offline' ? (
              <WifiOff className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <span className={`h-2 w-2 rounded-full ${statusStyles.dot}`} />
            )}
            <span>{statusStyles.label}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshHealth()}
            title="Re-check backend status"
            aria-label="Re-check backend status"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-800 bg-[#111827] text-slate-400 transition hover:border-cyan-500/40 hover:text-cyan-300"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${backendHealth.state === 'checking' ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}
