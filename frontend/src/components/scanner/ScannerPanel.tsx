import type { FormEvent, KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Link2,
  Loader2,
  Mail,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { SAMPLE_INPUTS } from '../../constants/samples';
import { useScanner } from '../../hooks/useScanner';

export function ScannerPanel() {
  const {
    mode,
    inputValue,
    isScanning,
    error,
    errorType,
    backendHealth,
    setMode,
    setInputValue,
    loadSample,
    runScan,
    clearError,
    refreshHealth,
  } = useScanner();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runScan();
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void runScan();
    }
  };

  const safeSample = SAMPLE_INPUTS[mode].safe;
  const phishingSample = SAMPLE_INPUTS[mode].phishing;

  return (
    <section
      aria-labelledby="scanner-heading"
      className="flex flex-col rounded-2xl border border-slate-800/90 bg-[#111827] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-6"
    >
      {/* Panel Header & Input Mode Toggle */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="scanner-heading" className="text-lg font-semibold text-slate-100">
            Target Payload Input
          </h2>
          <p className="text-xs text-slate-400">
            Choose input mode matching backend <code className="font-mono text-cyan-300">is_url</code>{' '}
            routing
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Scan input type"
          className="inline-flex rounded-xl border border-slate-800 bg-[#0B0F17] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'url'}
            onClick={() => setMode('url')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'url'
                ? 'border border-cyan-500/35 bg-cyan-500/15 text-cyan-300'
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>URL Scan</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'text'}
            onClick={() => setMode('text')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'text'
                ? 'border border-cyan-500/35 bg-cyan-500/15 text-cyan-300'
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Email / Text</span>
          </button>
        </div>
      </div>

      {/* Scanner Form */}
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="target-input"
              className="flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-slate-300"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-400" />
              <span>{mode === 'url' ? 'Target URL' : 'Message / Email Body'}</span>
            </label>
            <span className="font-mono text-[11px] text-slate-500">
              {inputValue.length} chars · is_url={mode === 'url' ? 'true' : 'false'}
            </span>
          </div>

          <div className="relative">
            {mode === 'url' ? (
              <input
                id="target-input"
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (error) clearError();
                }}
                placeholder="https://example.com or http://secure-login-update.xyz/@fake"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-xl border border-slate-700/80 bg-[#0B0F17] py-3.5 pr-10 pl-4 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none"
              />
            ) : (
              <textarea
                id="target-input"
                rows={5}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (error) clearError();
                }}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Paste suspicious email, SMS, or webpage snippet here... (Ctrl + Enter to scan)"
                spellCheck={false}
                className="w-full resize-y rounded-xl border border-slate-700/80 bg-[#0B0F17] p-4 pr-10 font-mono text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none"
              />
            )}

            {inputValue && (
              <button
                type="button"
                onClick={() => {
                  setInputValue('');
                  clearError();
                }}
                title="Clear input"
                aria-label="Clear input"
                className="absolute top-3 right-3 rounded-md p-1 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sample Presets (1 Safe + 1 Phishing) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#0B0F17]/70 px-3.5 py-2.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Quick Test Samples:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadSample('safe')}
              title={safeSample.description}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-500/20"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{safeSample.label}</span>
            </button>

            <button
              type="button"
              onClick={() => loadSample('phishing')}
              title={phishingSample.description}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:border-rose-400/60 hover:bg-rose-500/20"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{phishingSample.label}</span>
            </button>
          </div>
        </div>

        {/* Validation / Backend Offline Error Alert */}
        {error && (
          <div
            role="alert"
            className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              errorType === 'validation'
                ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  errorType === 'validation' ? 'text-amber-400' : 'text-rose-400'
                }`}
              />
              <div className="flex-1 space-y-1.5">
                <p className="font-medium">{error}</p>
                {errorType === 'offline' && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void refreshHealth()}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-400/35 bg-rose-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/25"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Retry Engine Ping</span>
                    </button>
                    <span className="font-mono text-[11px] text-rose-300/80">
                      Expected backend: http://127.0.0.1:8000
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Proactive Offline Notice when idle */}
        {!error && backendHealth.state === 'offline' && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-950/20 px-3.5 py-2.5 text-xs text-rose-300">
            <span className="truncate">
              Backend offline — start FastAPI on port 8000 to enable live scanning.
            </span>
            <button
              type="button"
              onClick={() => void refreshHealth()}
              className="shrink-0 font-mono text-[11px] font-semibold text-rose-200 underline underline-offset-2 hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Primary Scan CTA */}
        <div className="mt-auto pt-1">
          <button
            type="submit"
            disabled={isScanning}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-cyan-500 px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.32)] transition hover:bg-cyan-400 focus:ring-2 focus:ring-cyan-400/60 focus:ring-offset-2 focus:ring-offset-[#111827] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400 disabled:shadow-none"
          >
            {isScanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Scanning Target Payload...</span>
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" />
                <span>Scan Now</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
