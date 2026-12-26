import { extractErrorMessages } from './format';
import type {
  ApiErrorInfo,
  PredictRequest,
  PredictSuccessResponse,
  ReportResponse,
} from './types';

export const DEFAULT_PREDICT_URL =
  'https://kjklj.app.n8n.cloud/webhook/house-price/predict';
export const PREDICT_URL = DEFAULT_PREDICT_URL;
export const REPORT_URL = 'https://kjklj.app.n8n.cloud/webhook/house-price/report';

export function validateApiUrl(raw: string): { url?: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: 'Enter an API URL before predicting.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { error: 'Enter a valid URL starting with https:// or http://.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { error: 'API URL must use https:// or http://.' };
  }
  return { url: parsed.toString() };
}

export class EstimatorApiError extends Error {
  readonly status?: number;
  readonly messages: string[];

  constructor(info: ApiErrorInfo) {
    super(info.messages[0] ?? 'Request failed');
    this.name = 'EstimatorApiError';
    this.status = info.status;
    this.messages = info.messages;
  }

  toInfo(): ApiErrorInfo {
    return {
      status: this.status,
      messages: this.messages,
    };
  }
}

async function parseJsonResponse(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text.trim()) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new EstimatorApiError({
      status: response.status,
      messages: [
        response.ok
          ? `Expected JSON response, received: ${text.trim().slice(0, 200)}`
          : `Request failed with status ${response.status}: ${text.trim().slice(0, 200)}`,
      ],
    });
  }
}

export async function predictPrices(
  payload: PredictRequest,
  endpointUrl: string = DEFAULT_PREDICT_URL,
): Promise<PredictSuccessResponse> {
  const validation = validateApiUrl(endpointUrl);
  if (!validation.url) {
    throw new EstimatorApiError({
      messages: [validation.error ?? 'Invalid API URL.'],
    });
  }

  let response: Response;
  try {
    response = await fetch(validation.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    const detail =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to reach the prediction service.';
    throw new EstimatorApiError({
      messages: [`Network error calling ${validation.url}: ${detail}`],
    });
  }

  const body = await parseJsonResponse(response);

  if (!response.ok) {
    throw new EstimatorApiError({
      status: response.status,
      messages: extractErrorMessages(
        body,
        `Prediction request failed (HTTP ${response.status}).`,
      ),
    });
  }

  if (!body || typeof body !== 'object') {
    throw new EstimatorApiError({
      status: response.status,
      messages: ['The prediction service returned an empty or unexpected response.'],
    });
  }

  const record = body as Record<string, unknown>;

  if (record.success === false) {
    throw new EstimatorApiError({
      status: response.status,
      messages: extractErrorMessages(body, 'Prediction request was rejected.'),
    });
  }

  if (record.success !== true || !Array.isArray(record.results)) {
    throw new EstimatorApiError({
      status: response.status,
      messages: extractErrorMessages(
        body,
        'The prediction service returned an unexpected payload format.',
      ),
    });
  }

  const comparison =
    record.comparison && typeof record.comparison === 'object'
      ? (record.comparison as PredictSuccessResponse['comparison'])
      : null;

  return {
    success: true,
    results: record.results as PredictSuccessResponse['results'],
    comparison,
  };
}

export async function fetchReport(signal?: AbortSignal): Promise<ReportResponse> {
  let response: Response;
  try {
    response = await fetch(REPORT_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    const detail =
      error instanceof Error && error.message
        ? error.message
        : 'Unable to reach the report endpoint.';
    throw new EstimatorApiError({
      messages: [`Network error: ${detail}`],
    });
  }

  const body = await parseJsonResponse(response);

  if (!response.ok) {
    throw new EstimatorApiError({
      status: response.status,
      messages: extractErrorMessages(
        body,
        `Report request failed (HTTP ${response.status}).`,
      ),
    });
  }

  if (!body || typeof body !== 'object') {
    throw new EstimatorApiError({
      status: response.status,
      messages: ['The report service returned an empty or unexpected response.'],
    });
  }

  const record = body as Record<string, unknown>;

  if (record.success === false) {
    throw new EstimatorApiError({
      status: response.status,
      messages: extractErrorMessages(body, 'Could not load report.'),
    });
  }

  const predictions =
    typeof record.predictions === 'number' && Number.isFinite(record.predictions)
      ? record.predictions
      : null;

  const model =
    record.model && typeof record.model === 'object'
      ? (record.model as ReportResponse['model'])
      : null;

  const recent = Array.isArray(record.recent)
    ? (record.recent as ReportResponse['recent'])
    : [];

  return {
    predictions,
    model,
    recent,
  };
}
