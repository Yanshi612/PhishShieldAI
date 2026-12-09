import type {
  AnalyzeRequest,
  AnalyzeResponse,
  DisplayVerdict,
  HealthResponse,
} from '../types/scanner';

const RAW_BASE = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL = RAW_BASE ? RAW_BASE.replace(/\/+$/, '') : '/api';

export class ScannerApiError extends Error {
  readonly code: 'OFFLINE' | 'HTTP_ERROR' | 'INVALID_RESPONSE';
  readonly statusCode?: number;

  constructor(
    message: string,
    code: 'OFFLINE' | 'HTTP_ERROR' | 'INVALID_RESPONSE',
    statusCode?: number,
  ) {
    super(message);
    this.name = 'ScannerApiError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function normalizeVerdict(status: string, riskScore: number): DisplayVerdict {
  const normalized = status.trim().toLowerCase();
  if (normalized === 'safe') return 'Safe';
  if (normalized === 'suspicious') return 'Suspicious';
  if (normalized === 'dangerous' || normalized === 'phishing') return 'Phishing';

  if (riskScore < 25) return 'Safe';
  if (riskScore < 65) return 'Suspicious';
  return 'Phishing';
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network connection failed';
    throw new ScannerApiError(
      `Unable to reach PhishShield AI backend (${detail}). Ensure the FastAPI server is running on port 8000.`,
      'OFFLINE',
    );
  }

  // Vite dev proxy returns 502/504 with empty/HTML body when local backend is down
  const contentType = response.headers.get('content-type') ?? '';
  if (!response.ok) {
    if (response.status >= 502 && response.status <= 504 && !contentType.includes('application/json')) {
      throw new ScannerApiError(
        'Backend engine is offline (proxy could not connect to http://127.0.0.1:8000). Start the FastAPI server and retry.',
        'OFFLINE',
        response.status,
      );
    }

    let detail = `Server returned HTTP ${response.status}`;
    if (contentType.includes('application/json')) {
      try {
        const errBody = (await response.json()) as { detail?: unknown; message?: unknown };
        if (typeof errBody.detail === 'string') {
          detail = errBody.detail;
        } else if (typeof errBody.message === 'string') {
          detail = errBody.message;
        }
      } catch {
        // Fallback to generic HTTP status message
      }
    }

    throw new ScannerApiError(detail, 'HTTP_ERROR', response.status);
  }

  if (!contentType.includes('application/json')) {
    throw new ScannerApiError(
      'Received an unexpected non-JSON response from the API endpoint.',
      'INVALID_RESPONSE',
      response.status,
    );
  }

  return (await response.json()) as T;
}

export async function checkBackendHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/', {
    method: 'GET',
    signal,
  });
}

export async function analyzeTarget(
  payload: AnalyzeRequest,
  signal?: AbortSignal,
): Promise<AnalyzeResponse> {
  const data = await requestJson<AnalyzeResponse>('/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (
    typeof data?.status !== 'string' ||
    typeof data?.risk_score !== 'number' ||
    !Array.isArray(data?.reasons)
  ) {
    throw new ScannerApiError(
      'Backend response did not match expected schema { status, risk_score, reasons }.',
      'INVALID_RESPONSE',
    );
  }

  return data;
}
