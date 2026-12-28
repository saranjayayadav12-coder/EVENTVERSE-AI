export type ProblemDetails = Readonly<{
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  correlation_id?: string;
}>;

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly correlationId: string;
  public readonly problem: ProblemDetails | undefined;

  public constructor(params: {
    message: string;
    status: number;
    correlationId: string;
    problem?: ProblemDetails;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.correlationId = params.correlationId;
    this.problem = params.problem;
  }
}

export type ApiRequestOptions = Readonly<{
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Readonly<Record<string, string>>;
  signal?: AbortSignal;
  correlationId?: string;
}>;

const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

function normalizeBaseUrl(rawBaseUrl: string): string {
  const trimmed = rawBaseUrl.trim();
  if (trimmed === '') {
    return '';
  }

  if (trimmed.startsWith('//')) {
    throw new Error('Invalid API baseUrl: protocol-relative URLs are not permitted.');
  }

  if (SCHEME_PATTERN.test(trimmed)) {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`Invalid API baseUrl protocol: ${parsed.protocol}`);
    }
  } else if (!trimmed.startsWith('/')) {
    throw new Error('Invalid API baseUrl: must be empty, a relative path, or http(s) URL.');
  }

  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
}

function buildSafeUrl(baseUrl: string, path: string): string {
  if (path.startsWith('//') || SCHEME_PATTERN.test(path)) {
    throw new Error('Invalid API request path: absolute or protocol-relative paths are forbidden.');
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}

function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000';
}

function isProblemDetails(value: unknown): value is ProblemDetails {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['type'] === 'string' &&
    typeof candidate['title'] === 'string' &&
    typeof candidate['status'] === 'number'
  );
}

/**
 * Centralised HTTP client boundary. Validates baseUrl/path against unintended
 * cross-origin redirects, propagates x-correlation-id, supports AbortSignal
 * cancellation, and normalises RFC 9457 error responses.
 * Contains zero hardcoded production URLs and zero fake responses.
 */
export function createApiClient(params: { baseUrl: string; fetchImpl?: typeof fetch }) {
  const baseUrl = normalizeBaseUrl(params.baseUrl);
  const fetchFn = params.fetchImpl ?? fetch;

  async function request<TResponse>(
    path: string,
    options: ApiRequestOptions = {},
  ): Promise<TResponse> {
    const url = buildSafeUrl(baseUrl, path);
    const correlationId = options.correlationId ?? createCorrelationId();

    const headers: Record<string, string> = {
      Accept: 'application/json, application/problem+json',
      'x-correlation-id': correlationId,
      ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    };

    const init: RequestInit = {
      method: options.method ?? 'GET',
      headers,
      ...(options.signal !== undefined ? { signal: options.signal } : {}),
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    };

    const response = await fetchFn(url, init);
    const echoedCorrelationId = response.headers.get('x-correlation-id') ?? correlationId;

    if (!response.ok) {
      let parsedProblem: ProblemDetails | undefined;
      try {
        const errorJson: unknown = await response.json();
        if (isProblemDetails(errorJson)) {
          parsedProblem = errorJson;
        }
      } catch {
        // Non-JSON error body handled below via safe status fallback.
      }

      throw new ApiClientError({
        message: parsedProblem?.detail ?? parsedProblem?.title ?? `HTTP ${response.status}`,
        status: response.status,
        correlationId: parsedProblem?.correlation_id ?? echoedCorrelationId,
        ...(parsedProblem !== undefined ? { problem: parsedProblem } : {}),
      });
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    try {
      return (await response.json()) as TResponse;
    } catch {
      throw new ApiClientError({
        message: 'Unexpected non-JSON response received from API.',
        status: response.status,
        correlationId: echoedCorrelationId,
      });
    }
  }

  return { request };
}
