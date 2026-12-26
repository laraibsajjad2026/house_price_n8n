import type {
  ComparisonEndpoint,
  PredictionResultItem,
  ScenarioPayload,
} from './types';

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function formatUsd(value: unknown): string {
  if (!isFiniteNumber(value)) {
    return 'Unavailable';
  }
  const hasCents = !Number.isInteger(value);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(value);
}

export function formatNumber(value: unknown): string {
  if (!isFiniteNumber(value)) {
    return '—';
  }
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatR2(value: unknown): string {
  if (!isFiniteNumber(value)) {
    return '—';
  }
  return value.toFixed(4);
}

export function extractScenarioDetails(
  item: PredictionResultItem,
  index: number,
  submittedScenarios: ScenarioPayload[],
): {
  title: string;
  specs: string[];
} {
  const raw = item.scenario;
  let title = `House ${index + 1}`;
  let matched: ScenarioPayload | undefined = submittedScenarios[index];

  let area: number | undefined;
  let bedrooms: number | undefined;
  let age: number | undefined;

  if (typeof raw === 'string' && raw.trim().length > 0) {
    title = raw.trim();
    const byName = submittedScenarios.find((s) => s.name === title);
    if (byName) {
      matched = byName;
    }
  } else if (raw && typeof raw === 'object') {
    if (typeof raw.name === 'string' && raw.name.trim().length > 0) {
      title = raw.name.trim();
      const byName = submittedScenarios.find((s) => s.name === title);
      if (byName) {
        matched = byName;
      }
    }
    if (isFiniteNumber(raw.area)) area = raw.area;
    if (isFiniteNumber(raw.bedrooms)) bedrooms = raw.bedrooms;
    if (isFiniteNumber(raw.age)) age = raw.age;
  }

  if (area === undefined && matched) area = matched.area;
  if (bedrooms === undefined && matched) bedrooms = matched.bedrooms;
  if (age === undefined && matched) age = matched.age;

  const specs: string[] = [];
  if (isFiniteNumber(area)) {
    specs.push(`${formatNumber(area)} sq ft`);
  }
  if (isFiniteNumber(bedrooms)) {
    specs.push(`${formatNumber(bedrooms)} ${bedrooms === 1 ? 'bedroom' : 'bedrooms'}`);
  }
  if (isFiniteNumber(age)) {
    specs.push(`${formatNumber(age)} ${age === 1 ? 'year' : 'years'} old`);
  }

  return { title, specs };
}

export function formatComparisonEndpoint(value: ComparisonEndpoint): {
  primary: string;
  secondary?: string;
} {
  if (typeof value === 'string' && value.trim().length > 0) {
    return { primary: value.trim() };
  }
  if (isFiniteNumber(value)) {
    return { primary: formatUsd(value) };
  }
  if (value && typeof value === 'object') {
    const label =
      typeof value.name === 'string' && value.name.trim()
        ? value.name.trim()
        : typeof value.scenario === 'string' && value.scenario.trim()
          ? value.scenario.trim()
          : undefined;
    const price = isFiniteNumber(value.price_usd)
      ? value.price_usd
      : isFiniteNumber(value.price)
        ? value.price
        : undefined;

    if (label && price !== undefined) {
      return { primary: label, secondary: formatUsd(price) };
    }
    if (label) {
      return { primary: label };
    }
    if (price !== undefined) {
      return { primary: formatUsd(price) };
    }
  }
  return { primary: '—' };
}

export function stringifyErrorItem(item: unknown): string | null {
  if (typeof item === 'string') {
    const trimmed = item.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (item && typeof item === 'object') {
    const record = item as Record<string, unknown>;
    const msg =
      typeof record.message === 'string'
        ? record.message.trim()
        : typeof record.error === 'string'
          ? record.error.trim()
          : typeof record.detail === 'string'
            ? record.detail.trim()
            : '';
    const field =
      typeof record.field === 'string'
        ? record.field.trim()
        : typeof record.path === 'string'
          ? record.path.trim()
          : '';
    if (field && msg) return `${field}: ${msg}`;
    if (msg) return msg;
    try {
      const serialized = JSON.stringify(item);
      return serialized !== '{}' ? serialized : null;
    } catch {
      return null;
    }
  }
  if (typeof item === 'number' || typeof item === 'boolean') {
    return String(item);
  }
  return null;
}

export function extractErrorMessages(body: unknown, fallback: string): string[] {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const parsed = record.errors
        .map(stringifyErrorItem)
        .filter((msg): msg is string => msg !== null);
      if (parsed.length > 0) return parsed;
    }
    if (record.error !== undefined && record.error !== null) {
      const single = stringifyErrorItem(record.error);
      if (single) return [single];
    }
    if (typeof record.message === 'string' && record.message.trim().length > 0) {
      return [record.message.trim()];
    }
  }
  if (typeof body === 'string' && body.trim().length > 0) {
    return [body.trim()];
  }
  return [fallback];
}
