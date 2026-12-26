import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDown, Home, Info, Link2, RotateCcw } from 'lucide-react';
import {
  DEFAULT_PREDICT_URL,
  EstimatorApiError,
  fetchReport,
  predictPrices,
  validateApiUrl,
} from './api';
import { EstimatorForm, MAX_HOUSES } from './components/EstimatorForm';
import { PredictionResults } from './components/PredictionResults';
import { ReportSection } from './components/ReportSection';
import type {
  ApiErrorInfo,
  HouseFieldErrors,
  HouseInput,
  PredictSuccessResponse,
  ReportResponse,
  ScenarioPayload,
} from './types';

const API_URL_STORAGE_KEY = 'house_price_estimator_api_url';
const HERO_IMAGE_SRC = '/src/assets/images/ames_suburban_home_hero_1798279386370.jpg';

function getInitialApiUrl(): string {
  try {
    const saved = window.localStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim().length > 0) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_PREDICT_URL;
}

function createHouse(
  index: number,
  preset?: { area: string; bedrooms: string; age: string },
): HouseInput {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${index}`,
    name: `House ${index + 1}`,
    customName: false,
    area: preset?.area ?? '',
    bedrooms: preset?.bedrooms ?? '',
    age: preset?.age ?? '',
  };
}

function parseNumericField(
  raw: string,
  label: string,
): { value?: number; error?: string } {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { error: `Enter ${label}.` };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { error: `Enter a valid number for ${label}.` };
  }
  return { value: parsed };
}

export default function App() {
  const [apiUrl, setApiUrl] = useState<string>(getInitialApiUrl);
  const [apiUrlError, setApiUrlError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [houses, setHouses] = useState<HouseInput[]>(() => [
    createHouse(0, { area: '1800', bedrooms: '3', age: '8' }),
  ]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, HouseFieldErrors>>({});
  const [notify, setNotify] = useState(false);

  const apiUrlInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const trimmed = apiUrl.trim();
      if (!trimmed || trimmed === DEFAULT_PREDICT_URL) {
        window.localStorage.removeItem(API_URL_STORAGE_KEY);
      } else {
        window.localStorage.setItem(API_URL_STORAGE_KEY, trimmed);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [apiUrl]);

  const [isPredicting, setIsPredicting] = useState(false);
  const [expectedResultCount, setExpectedResultCount] = useState(1);
  const [predictError, setPredictError] = useState<ApiErrorInfo | null>(null);
  const [predictResult, setPredictResult] = useState<PredictSuccessResponse | null>(null);
  const [submittedScenarios, setSubmittedScenarios] = useState<ScenarioPayload[]>([]);
  const [notifyRequested, setNotifyRequested] = useState(false);

  const [report, setReport] = useState<ReportResponse | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(true);
  const [reportError, setReportError] = useState<ApiErrorInfo | null>(null);

  const reportAbortRef = useRef<AbortController | null>(null);

  const loadReport = useCallback(async () => {
    reportAbortRef.current?.abort();
    const controller = new AbortController();
    reportAbortRef.current = controller;

    setIsLoadingReport(true);
    setReportError(null);

    try {
      const data = await fetchReport(controller.signal);
      if (!controller.signal.aborted) {
        setReport(data);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (!controller.signal.aborted) {
        if (err instanceof EstimatorApiError) {
          setReportError(err.toInfo());
        } else {
          setReportError({
            messages: ['An unexpected error occurred while loading the report.'],
          });
        }
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoadingReport(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadReport();
    return () => {
      reportAbortRef.current?.abort();
    };
  }, [loadReport]);

  const handleAddHouse = () => {
    setHouses((prev) => {
      if (prev.length >= MAX_HOUSES) return prev;
      return [...prev, createHouse(prev.length)];
    });
  };

  const handleRemoveHouse = (id: string) => {
    setHouses((prev) => {
      if (prev.length <= 1) return prev;
      return prev
        .filter((h) => h.id !== id)
        .map((h, idx) => (h.customName ? h : { ...h, name: `House ${idx + 1}` }));
    });
    setFieldErrors((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleChangeHouse = (
    id: string,
    field: 'name' | 'area' | 'bedrooms' | 'age',
    value: string,
  ) => {
    setHouses((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        if (field === 'name') {
          return { ...h, name: value, customName: true };
        }
        return { ...h, [field]: value };
      }),
    );

    if (field !== 'name') {
      setFieldErrors((prev) => {
        const existing = prev[id];
        if (!existing || !existing[field]) return prev;
        const updated = { ...existing };
        delete updated[field];
        const next = { ...prev };
        if (Object.keys(updated).length === 0) {
          delete next[id];
        } else {
          next[id] = updated;
        }
        return next;
      });
    }
  };

  const handleApiUrlChange = (value: string) => {
    setApiUrl(value);
    if (apiUrlError) {
      setApiUrlError(null);
    }
  };

  const handleResetApiUrl = () => {
    setApiUrl(DEFAULT_PREDICT_URL);
    setApiUrlError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const urlValidation = validateApiUrl(apiUrl);
    if (!urlValidation.url) {
      setApiUrlError(urlValidation.error ?? 'Enter a valid API URL.');
      apiUrlInputRef.current?.focus();
    } else {
      setApiUrlError(null);
    }

    const nextErrors: Record<string, HouseFieldErrors> = {};
    const scenarios: ScenarioPayload[] = [];

    houses.forEach((house, index) => {
      const areaResult = parseNumericField(house.area, 'area');
      const bedroomsResult = parseNumericField(house.bedrooms, 'bedrooms');
      const ageResult = parseNumericField(house.age, 'age');

      const houseErr: HouseFieldErrors = {};
      if (areaResult.error) houseErr.area = areaResult.error;
      if (bedroomsResult.error) houseErr.bedrooms = bedroomsResult.error;
      if (ageResult.error) houseErr.age = ageResult.error;

      if (Object.keys(houseErr).length > 0) {
        nextErrors[house.id] = houseErr;
      } else {
        scenarios.push({
          name: house.name.trim() || `House ${index + 1}`,
          area: areaResult.value as number,
          bedrooms: bedroomsResult.value as number,
          age: ageResult.value as number,
        });
      }
    });

    if (Object.keys(nextErrors).length > 0 || !urlValidation.url) {
      setFieldErrors(nextErrors);
      setPredictError(null);
      return;
    }

    setFieldErrors({});
    setPredictError(null);
    setExpectedResultCount(scenarios.length);
    setIsPredicting(true);

    const requestNotify = notify;

    try {
      const data = await predictPrices(
        {
          scenarios,
          notify: requestNotify,
        },
        urlValidation.url,
      );
      setPredictResult(data);
      setSubmittedScenarios(scenarios);
      setNotifyRequested(requestNotify);
      void loadReport();
    } catch (err) {
      setPredictResult(null);
      if (err instanceof EstimatorApiError) {
        setPredictError(err.toInfo());
      } else {
        setPredictError({
          messages: ['An unexpected error occurred while predicting prices.'],
        });
      }
    } finally {
      setIsPredicting(false);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F4F6F8] text-[#0F172A]">
      <header className="bg-white/95 backdrop-blur-sm border-b border-[#DFE4EC] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
          <a
            href="#top"
            className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            House price estimator
          </a>

          <nav
            aria-label="Page sections"
            className="hidden md:flex items-center gap-6 text-sm text-[#475569]"
          >
            <a
              href="#estimator"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Estimator
            </a>
            <a
              href="#report"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Model report
            </a>
            <a
              href="#recent"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Recent predictions
            </a>
          </nav>

          <button
            type="button"
            onClick={() => void loadReport()}
            disabled={isLoadingReport}
            className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] min-h-[40px] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F6F8] hover:border-[#94A3B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Refresh report
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <section
          aria-label="Overview"
          className="mb-8 sm:mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"
        >
          <div className="lg:col-span-7 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#0E4758]">
                Ames, Iowa sales · 2006–2010 · US dollars
              </p>
              <h1 className="mt-3 text-[clamp(2rem,4vw,3.125rem)] font-semibold tracking-tight text-[#0F172A] leading-[1.1] text-balance">
                Compare home values with real market predictions
              </h1>
              <p className="mt-4 text-base text-[#475569] max-w-xl leading-relaxed">
                Enter living area, bedrooms, and age for up to four houses to request USD price estimates from your configured prediction endpoint.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <a
                  href="#estimator"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E4758] px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0A3542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758]"
                >
                  <span>Start comparing</span>
                  <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href="#report"
                  className="text-sm font-medium text-[#334155] hover:text-[#0E4758] hover:underline underline-offset-4 transition-colors whitespace-nowrap py-2"
                >
                  View model report
                </a>
              </div>
            </div>

            <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-[#D8E1E8] bg-white px-4 py-3 text-sm text-[#334155] max-w-2xl">
              <Info
                className="h-4 w-4 text-[#0E4758] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                Prices are in US dollars (USD), learned from Ames, Iowa sales (2006–2010), not the Pakistani market.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-56 sm:h-72 lg:h-full min-h-[240px] w-full rounded-2xl overflow-hidden border border-[#DFE4EC] architectural-fallback">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_SRC}
                  alt="Two-story American craftsman residential house in Ames, Iowa at golden hour"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#0E4758]">
                  <Home className="h-10 w-10 mb-2 opacity-70" aria-hidden="true" />
                  <p className="text-sm font-medium">Ames, Iowa residential reference</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent"
              />
              <p className="absolute left-4 right-4 bottom-3.5 text-xs font-medium text-white/95">
                Reference architecture · Ames, Iowa dataset (2006–2010)
              </p>
            </div>
          </div>
        </section>

        <section
          aria-label="API endpoint configuration"
          className="mb-5 bg-white border border-[#DFE4EC] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="api-url-input"
                className="flex items-center gap-1.5 text-sm font-medium text-[#334155] mb-1.5"
              >
                <Link2 className="h-4 w-4 text-[#0E4758] shrink-0" aria-hidden="true" />
                <span>API URL</span>
              </label>
              <input
                ref={apiUrlInputRef}
                id="api-url-input"
                type="url"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                value={apiUrl}
                onChange={(e) => handleApiUrlChange(e.target.value)}
                disabled={isPredicting}
                placeholder="https://example.com/webhook/house-price/predict"
                aria-invalid={Boolean(apiUrlError)}
                aria-describedby={apiUrlError ? 'api-url-error' : 'api-url-hint'}
                className={`w-full rounded-lg border bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 min-h-[44px] text-sm font-mono text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:opacity-70 ${
                  apiUrlError
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0E4758] focus:ring-[#0E4758]/15'
                }`}
              />
            </div>

            {apiUrl.trim() !== DEFAULT_PREDICT_URL && (
              <button
                type="button"
                onClick={handleResetApiUrl}
                disabled={isPredicting}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 min-h-[44px] text-sm font-medium text-[#334155] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4F6F8] hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4758] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Reset default</span>
              </button>
            )}
          </div>

          {apiUrlError ? (
            <p
              id="api-url-error"
              role="alert"
              className="mt-1.5 text-xs text-[#B91C1C]"
            >
              {apiUrlError}
            </p>
          ) : (
            <p id="api-url-hint" className="mt-1.5 text-xs text-[#64748B]">
              Predict sends a POST request with a JSON body containing{' '}
              <span className="font-mono text-[#334155]">scenarios</span> and{' '}
              <span className="font-mono text-[#334155]">notify</span> to this URL.
            </p>
          )}
        </section>

        <EstimatorForm
          houses={houses}
          fieldErrors={fieldErrors}
          notify={notify}
          isSubmitting={isPredicting}
          onAddHouse={handleAddHouse}
          onRemoveHouse={handleRemoveHouse}
          onChangeHouse={handleChangeHouse}
          onChangeNotify={setNotify}
          onSubmit={handleSubmit}
        />

        <PredictionResults
          isLoading={isPredicting}
          expectedCount={expectedResultCount}
          error={predictError}
          result={predictResult}
          submittedScenarios={submittedScenarios}
          notifyRequested={notifyRequested}
        />

        <ReportSection
          report={report}
          isLoading={isLoadingReport}
          error={reportError}
          onRefresh={() => void loadReport()}
        />
      </main>

      <footer className="border-t border-[#DFE4EC] mt-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#64748B]">
          <p className="leading-relaxed">
            All estimates are shown in US dollars (USD) and learned from Ames, Iowa residential sales (2006–2010), not the Pakistani market.
          </p>
          <a
            href="#top"
            className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
