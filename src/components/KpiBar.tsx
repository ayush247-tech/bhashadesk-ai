import type { KpiMetrics } from '../types/ticket';

interface KpiBarProps {
  metrics: KpiMetrics;
}

export function KpiBar({ metrics }: KpiBarProps) {
  const languagesSummary =
    metrics.languagesHandled.length > 0 ? metrics.languagesHandled.join(' · ') : 'None yet';

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1C2F4E] rounded-lg border border-[#1C2F4E] bg-[#0C172A]"
    >
      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-400">Total Tickets Processed</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <span
            data-testid="kpi-total-tickets"
            className="font-mono text-2xl font-semibold tracking-tight text-slate-50 tabular-nums"
          >
            {metrics.totalProcessed}
          </span>
          <span className="text-xs text-slate-400">Active session queue</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-400">P1 Critical Alerts</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <span
            data-testid="kpi-p1-alerts"
            className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${
              metrics.p1CriticalAlerts > 0 ? 'text-red-400' : 'text-slate-50'
            }`}
          >
            {metrics.p1CriticalAlerts}
          </span>
          <span className="text-xs text-slate-400">Immediate SLA desk</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-400">Avg Triage Time</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <span
            data-testid="kpi-avg-triage"
            className="font-mono text-2xl font-semibold tracking-tight text-teal-300 tabular-nums"
          >
            {metrics.avgTriageSeconds.toFixed(1)}s
          </span>
          <span className="text-xs text-slate-400">End-to-end classification</span>
        </div>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-medium text-slate-400">Languages Handled</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-2">
          <span
            data-testid="kpi-languages-count"
            className="font-mono text-2xl font-semibold tracking-tight text-sky-300 tabular-nums"
          >
            {metrics.languagesHandled.length}
          </span>
          <span className="text-xs text-slate-300 truncate max-w-[180px]" title={languagesSummary}>
            {languagesSummary}
          </span>
        </div>
      </div>
    </section>
  );
}
