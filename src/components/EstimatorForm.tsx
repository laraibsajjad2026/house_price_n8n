import type { FormEvent } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import type { HouseFieldErrors, HouseInput } from '../types';

export const MAX_HOUSES = 4;

interface EstimatorFormProps {
  houses: HouseInput[];
  fieldErrors: Record<string, HouseFieldErrors>;
  notify: boolean;
  isSubmitting: boolean;
  onAddHouse: () => void;
  onRemoveHouse: (id: string) => void;
  onChangeHouse: (
    id: string,
    field: 'name' | 'area' | 'bedrooms' | 'age',
    value: string,
  ) => void;
  onChangeNotify: (checked: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function EstimatorForm({
  houses,
  fieldErrors,
  notify,
  isSubmitting,
  onAddHouse,
  onRemoveHouse,
  onChangeHouse,
  onChangeNotify,
  onSubmit,
}: EstimatorFormProps) {
  const canAdd = houses.length < MAX_HOUSES;
  const isMulti = houses.length > 1;

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="bg-white border border-[#DFE4EC] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="px-5 sm:px-8 py-5 border-b border-[#E6EAF0] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h2
              id="estimator-heading"
              className="text-lg sm:text-xl font-semibold tracking-tight text-[#0F172A]"
            >
              Property details
            </h2>
            <span className="text-sm text-[#64748B] tabular-nums">
              {houses.length} of {MAX_HOUSES} {houses.length === 1 ? 'house' : 'houses'}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Add up to four properties to compare estimated USD sale prices side by side.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddHouse}
          disabled={!canAdd || isSubmitting}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] min-h-[40px] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F6F8] hover:border-[#94A3B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add house</span>
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate>
        <div
          className={`p-5 sm:p-8 ${
            isMulti ? 'grid grid-cols-1 lg:grid-cols-2 gap-5' : ''
          }`}
        >
          {houses.map((house, index) => {
            const errors = fieldErrors[house.id] ?? {};
            const areaId = `house-${house.id}-area`;
            const bedroomsId = `house-${house.id}-bedrooms`;
            const ageId = `house-${house.id}-age`;
            const nameId = `house-${house.id}-name`;

            return (
              <fieldset
                key={house.id}
                disabled={isSubmitting}
                className={`min-w-0 disabled:opacity-75 transition-colors ${
                  isMulti
                    ? 'rounded-xl bg-[#F8FAFC] p-5 border border-[#E6EAF0]'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-baseline gap-2.5 min-w-0 flex-1 max-w-xs">
                    <span className="font-mono text-xs font-medium text-[#0E4758] tabular-nums shrink-0">
                      0{index + 1}.
                    </span>
                    <label htmlFor={nameId} className="sr-only">
                      Label for house {index + 1}
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      value={house.name}
                      onChange={(e) => onChangeHouse(house.id, 'name', e.target.value)}
                      placeholder={`House ${index + 1}`}
                      maxLength={40}
                      className="w-full min-w-0 bg-transparent text-base font-semibold text-[#0F172A] placeholder:text-[#94A3B8] border-b border-transparent hover:border-[#CBD5E1] focus:border-[#0E4758] focus:outline-none py-0.5 transition-colors"
                    />
                  </div>

                  {houses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveHouse(house.id)}
                      disabled={isSubmitting}
                      aria-label={`Remove ${house.name.trim() || `House ${index + 1}`}`}
                      className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-[#64748B] min-h-[36px] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div
                  className={`grid grid-cols-1 gap-4 ${
                    isMulti ? 'sm:grid-cols-3' : 'sm:grid-cols-3 sm:gap-5'
                  }`}
                >
                  <div>
                    <label
                      htmlFor={areaId}
                      className="block text-sm font-medium text-[#334155] mb-1.5"
                    >
                      Area
                    </label>
                    <div className="relative">
                      <input
                        id={areaId}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        value={house.area}
                        onChange={(e) => onChangeHouse(house.id, 'area', e.target.value)}
                        placeholder="1800"
                        aria-invalid={Boolean(errors.area)}
                        aria-describedby={errors.area ? `${areaId}-error` : undefined}
                        className={`w-full rounded-lg border bg-white pl-3.5 pr-14 py-2.5 min-h-[44px] text-base font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                          errors.area
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0E4758] focus:ring-[#0E4758]/15'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#64748B]"
                      >
                        sq ft
                      </span>
                    </div>
                    {errors.area && (
                      <p
                        id={`${areaId}-error`}
                        className="mt-1.5 text-xs text-[#B91C1C]"
                        role="alert"
                      >
                        {errors.area}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={bedroomsId}
                      className="block text-sm font-medium text-[#334155] mb-1.5"
                    >
                      Bedrooms
                    </label>
                    <div className="relative">
                      <input
                        id={bedroomsId}
                        type="number"
                        inputMode="numeric"
                        step="any"
                        value={house.bedrooms}
                        onChange={(e) =>
                          onChangeHouse(house.id, 'bedrooms', e.target.value)
                        }
                        placeholder="3"
                        aria-invalid={Boolean(errors.bedrooms)}
                        aria-describedby={
                          errors.bedrooms ? `${bedroomsId}-error` : undefined
                        }
                        className={`w-full rounded-lg border bg-white pl-3.5 pr-12 py-2.5 min-h-[44px] text-base font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                          errors.bedrooms
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0E4758] focus:ring-[#0E4758]/15'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#64748B]"
                      >
                        beds
                      </span>
                    </div>
                    {errors.bedrooms && (
                      <p
                        id={`${bedroomsId}-error`}
                        className="mt-1.5 text-xs text-[#B91C1C]"
                        role="alert"
                      >
                        {errors.bedrooms}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={ageId}
                      className="block text-sm font-medium text-[#334155] mb-1.5"
                    >
                      Age
                    </label>
                    <div className="relative">
                      <input
                        id={ageId}
                        type="number"
                        inputMode="decimal"
                        step="any"
                        value={house.age}
                        onChange={(e) => onChangeHouse(house.id, 'age', e.target.value)}
                        placeholder="8"
                        aria-invalid={Boolean(errors.age)}
                        aria-describedby={errors.age ? `${ageId}-error` : undefined}
                        className={`w-full rounded-lg border bg-white pl-3.5 pr-14 py-2.5 min-h-[44px] text-base font-mono tabular-nums text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                          errors.age
                            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                            : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0E4758] focus:ring-[#0E4758]/15'
                        }`}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#64748B]"
                      >
                        years
                      </span>
                    </div>
                    {errors.age && (
                      <p
                        id={`${ageId}-error`}
                        className="mt-1.5 text-xs text-[#B91C1C]"
                        role="alert"
                      >
                        {errors.age}
                      </p>
                    )}
                  </div>
                </div>
              </fieldset>
            );
          })}
        </div>

        <div className="px-5 sm:px-8 py-4 bg-[#F8FAFC] border-t border-[#E6EAF0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <label className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer select-none text-sm font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={notify}
              onChange={(e) => onChangeNotify(e.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-[#94A3B8] accent-[#0E4758] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] cursor-pointer disabled:cursor-not-allowed"
            />
            <span>Email the result to the owner</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E4758] px-7 py-2.5 min-h-[44px] text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all hover:bg-[#0A3542] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_1px_2px_rgba(14,71,88,0.22)] w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Predicting...</span>
              </>
            ) : (
              <span>Predict price</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
