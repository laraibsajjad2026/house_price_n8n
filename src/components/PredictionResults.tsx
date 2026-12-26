import { AlertCircle, MailCheck } from 'lucide-react';
import {
  extractScenarioDetails,
  formatComparisonEndpoint,
  formatUsd,
} from '../format';
import type {
  ApiErrorInfo,
  PredictSuccessResponse,
  ScenarioPayload,
} from '../types';

interface PredictionResultsProps {
  isLoading: boolean;
  expectedCount: number;
  error: ApiErrorInfo | null;
  result: PredictSuccessResponse | null;
  submittedScenarios: ScenarioPayload[];
  notifyRequested: boolean;
}

export function PredictionResults({
  isLoading,
  expectedCount,
  error,
  result,
  submittedScenarios,
  notifyRequested,
}: PredictionResultsProps) {
  if (!isLoading && !error && !result) {
    return null;
  }

  if (isLoading) {
    const rowCount = Math.max(1, Math.min(4, expectedCount));
    return (
      <section
        aria-label="Loading prediction results"
        aria-busy="true"
        className="mt-6 bg-white border border-[#DFE4EC] rounded-2xl p-5 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
      >
        <div className="h-6 w-44 rounded bg-[#E6EAF0] animate-pulse" />
        <div className="mt-2 h-4 w-64 max-w-full rounded bg-[#EEF2F6] animate-pulse" />
        <div className="mt-6 divide-y divide-[#E6EAF0]">
          {Array.from({ length: rowCount }).map((_, idx) => (
            <div
              key={idx}
              className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="h-5 w-28 rounded bg-[#E6EAF0] animate-pulse" />
                <div className="h-4 w-52 max-w-full rounded bg-[#EEF2F6] animate-pulse" />
              </div>
              <div className="h-8 w-36 rounded bg-[#E6EAF0] animate-pulse" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        aria-live="assertive"
        className="mt-6 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 sm:p-6 animate-result-enter"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="h-5 w-5 text-[#B91C1C] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="text-base font-semibold text-[#991B1B]">
                Prediction failed
              </h2>
              {error.status !== undefined && (
                <span className="text-xs font-mono tabular-nums text-[#B91C1C]">
                  · HTTP {error.status}
                </span>
              )}
            </div>
            {error.messages.length === 1 ? (
              <p className="mt-1.5 text-sm text-[#991B1B] break-words leading-relaxed">
                {error.messages[0]}
              </p>
            ) : (
              <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-[#991B1B]">
                {error.messages.map((message, idx) => (
                  <li key={idx} className="break-words leading-relaxed">
                    {message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return null;
  }

  const numericPrices = result.results
    .map((item) => item.price_usd)
    .filter(
      (value): value is number =>
        typeof value === 'number' && Number.isFinite(value) && value >= 0,
    );

  const hasMultipleNumeric = result.results.length > 1 && numericPrices.length > 1;
  const maxPositivePrice = numericPrices.length > 0 ? Math.max(...numericPrices) : 0;
  const hasSpread =
    hasMultipleNumeric && Math.max(...numericPrices) > Math.min(...numericPrices);
  const minPrice = hasSpread ? Math.min(...numericPrices) : null;
  const maxPrice = hasSpread ? Math.max(...numericPrices) : null;

  const lowestDisplay = result.comparison
    ? formatComparisonEndpoint(result.comparison.lowest)
    : null;
  const highestDisplay = result.comparison
    ? formatComparisonEndpoint(result.comparison.highest)
    : null;

  return (
    <section
      aria-labelledby="results-heading"
      aria-live="polite"
      className="mt-6 bg-white border border-[#DFE4EC] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] animate-result-enter"
    >
      <div className="px-5 sm:px-8 pt-6 pb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div>
          <h2
            id="results-heading"
            className="text-lg sm:text-xl font-semibold tracking-tight text-[#0F172A]"
          >
            Estimated {result.results.length === 1 ? 'price' : 'prices'}
          </h2>
          {notifyRequested && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#0E4758]">
              <MailCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Owner email notification requested for this estimate.</span>
            </p>
          )}
        </div>
        <p className="text-xs sm:text-sm text-[#64748B]">
          US dollars (USD) · Ames, Iowa (2006–2010)
        </p>
      </div>

      {result.comparison && lowestDisplay && highestDisplay && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#E6EAF0] border-y border-[#E6EAF0]">
          <div className="bg-[#F8FAFC] px-5 sm:px-8 py-4">
            <p className="text-xs font-medium text-[#64748B]">Lowest estimate</p>
            <p className="mt-1 text-base font-semibold text-[#0F172A] font-mono tabular-nums break-words">
              {lowestDisplay.primary}
            </p>
            {lowestDisplay.secondary && (
              <p className="mt-0.5 text-sm font-mono tabular-nums text-[#475569]">
                {lowestDisplay.secondary}
              </p>
            )}
          </div>

          <div className="bg-[#F8FAFC] px-5 sm:px-8 py-4">
            <p className="text-xs font-medium text-[#64748B]">Highest estimate</p>
            <p className="mt-1 text-base font-semibold text-[#0F172A] font-mono tabular-nums break-words">
              {highestDisplay.primary}
            </p>
            {highestDisplay.secondary && (
              <p className="mt-0.5 text-sm font-mono tabular-nums text-[#475569]">
                {highestDisplay.secondary}
              </p>
            )}
          </div>

          <div className="bg-[#EEF4F6] px-5 sm:px-8 py-4">
            <p className="text-xs font-medium text-[#0E4758]">Price spread</p>
            <p className="mt-1 text-lg font-semibold text-[#0E4758] font-mono tabular-nums">
              {formatUsd(result.comparison.difference_usd)}
            </p>
          </div>
        </div>
      )}

      {result.results.length === 0 ? (
        <p className="px-5 sm:px-8 py-8 text-sm text-[#64748B]">
          The service returned no prediction results.
        </p>
      ) : (
        <ul
          className={`px-5 sm:px-8 divide-y divide-[#E6EAF0] ${
            result.comparison ? '' : 'border-t border-[#E6EAF0]'
          }`}
        >
          {result.results.map((item, index) => {
            const { title, specs } = extractScenarioDetails(
              item,
              index,
              submittedScenarios,
            );
            const hasValidPrice =
              typeof item.price_usd === 'number' && Number.isFinite(item.price_usd);
            const isLowest =
              hasValidPrice && minPrice !== null && item.price_usd === minPrice;
            const isHighest =
              hasValidPrice && maxPrice !== null && item.price_usd === maxPrice;
            const note =
              typeof item.note === 'string' && item.note.trim().length > 0
                ? item.note.trim()
                : null;
            const barPercent =
              hasMultipleNumeric &&
              hasValidPrice &&
              maxPositivePrice > 0 &&
              (item.price_usd as number) >= 0
                ? Math.max(4, ((item.price_usd as number) / maxPositivePrice) * 100)
                : null;

            return (
              <li key={`${title}-${index}`} className="py-5 sm:py-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="text-base font-semibold text-[#0F172A]">
                        {title}
                      </h3>
                      {isLowest && (
                        <span className="text-xs font-medium text-[#0E4758]">
                          · Lowest
                        </span>
                      )}
                      {isHighest && (
                        <span className="text-xs font-medium text-[#0E4758]">
                          · Highest
                        </span>
                      )}
                    </div>

                    {specs.length > 0 && (
                      <p className="mt-1 text-sm text-[#475569] tabular-nums">
                        {specs.join(' · ')}
                      </p>
                    )}

                    {note && (
                      <p className="mt-2 text-sm text-[#475569] leading-relaxed max-w-prose">
                        {note}
                      </p>
                    )}
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-mono text-2xl sm:text-[1.875rem] font-semibold tracking-tight tabular-nums text-[#0F172A] leading-tight">
                      {formatUsd(item.price_usd)}
                    </p>
                    {hasValidPrice && (
                      <p className="mt-0.5 text-xs font-medium text-[#64748B]">USD</p>
                    )}
                  </div>
                </div>

                {barPercent !== null && (
                  <div
                    className="mt-3.5 h-2 w-full rounded-full bg-[#EEF2F6] overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isHighest ? 'bg-[#0E4758]' : 'bg-[#5B8A98]'
                      }`}
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
