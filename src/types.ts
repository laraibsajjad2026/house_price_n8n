export interface HouseInput {
  id: string;
  name: string;
  customName: boolean;
  area: string;
  bedrooms: string;
  age: string;
}

export interface HouseFieldErrors {
  area?: string;
  bedrooms?: string;
  age?: string;
}

export interface ScenarioPayload {
  name: string;
  area: number;
  bedrooms: number;
  age: number;
}

export interface PredictRequest {
  scenarios: ScenarioPayload[];
  notify: boolean;
}

export interface ScenarioObject {
  name?: string;
  area?: number;
  bedrooms?: number;
  age?: number;
}

export interface PredictionResultItem {
  scenario: string | ScenarioObject | null | undefined;
  price_usd: number | null | undefined;
  note?: string | null;
}

export type ComparisonEndpoint =
  | string
  | number
  | {
      name?: string;
      scenario?: string;
      price_usd?: number;
      price?: number;
    }
  | null
  | undefined;

export interface PredictionComparison {
  lowest: ComparisonEndpoint;
  highest: ComparisonEndpoint;
  difference_usd: number | null | undefined;
}

export interface PredictSuccessResponse {
  success: true;
  results: PredictionResultItem[];
  comparison: PredictionComparison | null;
}

export interface PredictFailureResponse {
  success: false;
  errors?: unknown[];
  error?: unknown;
}

export interface ApiErrorInfo {
  status?: number;
  messages: string[];
}

export interface ModelInfo {
  model: string | null | undefined;
  test_mae_usd: number | null | undefined;
  test_r2: number | null | undefined;
}

export interface RecentPrediction {
  area: number | null | undefined;
  bedrooms: number | null | undefined;
  age: number | null | undefined;
  price_usd: number | null | undefined;
}

export interface ReportResponse {
  predictions: number | null;
  model: ModelInfo | null;
  recent: RecentPrediction[];
}
