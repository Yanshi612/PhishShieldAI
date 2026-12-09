import { Lock, Radar } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="mb-8 flex flex-col gap-4 border-b border-slate-800/80 pb-7 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
          <Radar className="h-3.5 w-3.5" />
          <span>Hybrid Rule + ML Detection · Live Endpoint</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-slate-50 sm:text-4xl">
          Real-Time Phishing{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
            Threat Scanner
          </span>
        </h1>

        <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
          Inspect suspicious URLs, spoofed brand links, and urgent email or SMS lures before
          interacting. Powered by hybrid heuristic scoring and machine learning classification.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111827] px-3 py-2 font-mono">
          <Lock className="h-3.5 w-3.5 text-cyan-400" />
          <span>POST /analyze</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111827] px-3 py-2 font-mono">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Safe</span>
          <span className="text-slate-600">·</span>
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span>Suspicious</span>
          <span className="text-slate-600">·</span>
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <span>Phishing</span>
        </div>
      </div>
    </section>
  );
}
