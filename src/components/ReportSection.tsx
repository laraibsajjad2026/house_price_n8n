import { AlertCircle, RefreshCw } from 'lucide-react';
import { formatNumber, formatR2, formatUsd } from '../format';
import type { ApiErrorInfo, ReportResponse } from '../types';

interface ReportSectionProps {
  report: ReportResponse | null;
  isLoading: boolean;
  error: ApiErrorInfo | null;
  onRefresh: () => void;
}

export function ReportSection({
  report,
  isLoading,
  error,
  onRefresh,
}: ReportSectionProps) {
  const modelName =
    report?.model &&
    typeof report.model.model === 'string' &&
    report.model.model.trim().length > 0
      ? report.model.model.trim()
      : null;

  return (
    <section
      id="report"
      aria-labelledby="report-heading"
      className="mt-12 sm:mt-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <h2
            id="report-heading"
            className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0F172A]"
          >
            Model report
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Live totals, holdout evaluation metrics, and recent predictions from the report endpoint.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] min-h-[40px] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F8FAFC] hover:border-[#94A3B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <RefreshCw
            className={`h-4 w-4 shrink-0 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isLoading ? 'Loading...' : 'Refresh'}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertCircle
              className="h-5 w-5 text-[#B91C1C] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-sm font-semibold text-[#991B1B]">
                  Could not load report
                </h3>
                {error.status !== undefined && (
                  <span className="text-xs font-mono tabular-nums text-[#B91C1C]">
                    · HTTP {error.status}
                  </span>
                )}
              </div>
              {error.messages.length === 1 ? (
                <p className="mt-1 text-sm text-[#991B1B] break-words">
                  {error.messages[0]}
                </p>
              ) : (
                <ul className="mt-1.5 list-disc pl-5 space-y-0.5 text-sm text-[#991B1B]">
                  {error.messages.map((msg, idx) => (
                    <li key={idx} className="break-words">
                      {msg}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-lg border border-[#FCA5A5] bg-white px-4 py-2 text-sm font-medium text-[#991B1B] min-h-[40px] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FEE2E2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:opacity-60 self-start"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading && !report && (
        <div
          aria-busy="true"
          aria-label="Loading report data"
          className="bg-white border border-[#DFE4EC] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E6EAF0] border-b border-[#E6EAF0]">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-white p-5 sm:p-6 space-y-2.5">
                <div className="h-3.5 w-24 rounded bg-[#EEF2F6] animate-pulse" />
                <div className="h-7 w-28 rounded bg-[#E6EAF0] animate-pulse" />
              </div>
            ))}
          </div>
          <div className="px-5 sm:px-8 py-4 border-b border-[#E6EAF0]">
            <div className="h-5 w-40 rounded bg-[#E6EAF0] animate-pulse" />
          </div>
          <div className="divide-y divide-[#EEF2F6]">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="px-5 sm:px-8 py-4 flex justify-between gap-4">
                <div className="h-4 w-24 rounded bg-[#EEF2F6] animate-pulse" />
                <div className="h-4 w-12 rounded bg-[#EEF2F6] animate-pulse" />
                <div className="h-4 w-14 rounded bg-[#EEF2F6] animate-pulse hidden sm:block" />
                <div className="h-4 w-24 rounded bg-[#E6EAF0] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {report && (
        <div className="bg-white border border-[#DFE4EC] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E6EAF0] border-b border-[#E6EAF0]">
            <div className="bg-white p-4 sm:p-6 min-w-0">
              <dt className="text-xs font-medium text-[#64748B]">Predictions</dt>
              <dd className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums text-[#0F172A]">
                {formatNumber(report.predictions)}
              </dd>
              <dd className="mt-1 text-xs text-[#64748B]">Total logged</dd>
            </div>

            <div className="bg-white p-4 sm:p-6 min-w-0">
              <dt className="text-xs font-medium text-[#64748B]">Model</dt>
              <dd
                className={`mt-1.5 tracking-tight break-words ${
                  modelName
                    ? 'text-lg sm:text-xl font-semibold text-[#0F172A]'
                    : 'text-base font-normal text-[#64748B]'
                }`}
              >
                {modelName ?? 'Not reported'}
              </dd>
              <dd className="mt-1 text-xs text-[#64748B]">Active estimator</dd>
            </div>

            <div className="bg-white p-4 sm:p-6 min-w-0">
              <dt className="text-xs font-medium text-[#64748B]">Test MAE</dt>
              <dd className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums text-[#0F172A]">
                {typeof report.model?.test_mae_usd === 'number' &&
                Number.isFinite(report.model.test_mae_usd)
                  ? formatUsd(report.model.test_mae_usd)
                  : '—'}
              </dd>
              <dd className="mt-1 text-xs text-[#64748B]">Mean absolute error (USD)</dd>
            </div>

            <div className="bg-white p-4 sm:p-6 min-w-0">
              <dt className="text-xs font-medium text-[#64748B]">Test R²</dt>
              <dd className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums text-[#0F172A]">
                {report.model ? formatR2(report.model.test_r2) : '—'}
              </dd>
              <dd className="mt-1 text-xs text-[#64748B]">Coefficient of determination</dd>
            </div>
          </dl>

          {report.model === null && (
            <p className="px-5 sm:px-8 py-2.5 bg-[#F8FAFC] border-b border-[#E6EAF0] text-xs text-[#64748B]">
              Model details are not currently returned by the report service.
            </p>
          )}

          <div id="recent">
            <div className="px-5 sm:px-8 py-4 border-b border-[#E6EAF0] flex items-baseline justify-between gap-4">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Recent predictions
              </h3>
              {report.recent.length > 0 && (
                <span className="text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                  {report.recent.length}{' '}
                  {report.recent.length === 1 ? 'entry' : 'entries'}
                </span>
              )}
            </div>

            {report.recent.length === 0 ? (
              <p className="px-5 sm:px-8 py-10 text-center text-sm text-[#64748B]">
                No recent predictions recorded yet.
              </p>
            ) : (
              <>
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8FAFC] border-b border-[#E6EAF0] text-xs font-medium text-[#475569]">
                        <th scope="col" className="py-3 pl-8 pr-4 font-medium">
                          Area (sq ft)
                        </th>
                        <th scope="col" className="py-3 px-4 font-medium text-right">
                          Bedrooms
                        </th>
                        <th scope="col" className="py-3 px-4 font-medium text-right">
                          Age (years)
                        </th>
                        <th scope="col" className="py-3 pl-4 pr-8 font-medium text-right">
                          Price (USD)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2F6] text-sm">
                      {report.recent.map((row, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-[#F8FAFC] transition-colors"
                        >
                          <td className="py-3.5 pl-8 pr-4 font-mono tabular-nums text-[#0F172A]">
                            {formatNumber(row.area)}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-[#334155] text-right">
                            {formatNumber(row.bedrooms)}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-[#334155] text-right">
                            {formatNumber(row.age)}
                          </td>
                          <td className="py-3.5 pl-4 pr-8 font-mono font-semibold tabular-nums text-[#0E4758] text-right">
                            {formatUsd(row.price_usd)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="sm:hidden divide-y divide-[#EEF2F6]">
                  {report.recent.map((row, idx) => {
                    const hasValidPrice =
                      typeof row.price_usd === 'number' && Number.isFinite(row.price_usd);
                    return (
                      <li key={idx} className="px-5 py-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-base font-semibold tabular-nums text-[#0E4758]">
                            {formatUsd(row.price_usd)}
                          </span>
                          {hasValidPrice && (
                            <span className="text-xs text-[#64748B]">USD</span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#475569] font-mono tabular-nums">
                          {formatNumber(row.area)} sq ft · {formatNumber(row.bedrooms)} bed ·{' '}
                          {formatNumber(row.age)} yrs
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
