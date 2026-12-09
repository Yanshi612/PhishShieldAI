import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SAMPLE_INPUTS } from '../constants/samples';
import {
  analyzeTarget,
  checkBackendHealth,
  normalizeVerdict,
  ScannerApiError,
} from '../services/scannerApi';
import type {
  ActiveNavTab,
  BackendHealth,
  ScanMode,
  ScanResult,
  ScannerContextValue,
  ScannerErrorType,
} from '../types/scanner';
import { ScannerContext } from './scannerContextObject';

export function ScannerProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ScanMode>('url');
  const [inputValue, setInputValue] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('scanner');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<ScannerErrorType>(null);
  const [backendHealth, setBackendHealth] = useState<BackendHealth>({
    state: 'checking',
    message: 'Checking backend engine...',
    lastCheckedAt: null,
  });

  const refreshHealth = useCallback(async () => {
    setBackendHealth((prev) => ({
      ...prev,
      state: 'checking',
      message: 'Pinging detection engine...',
    }));

    try {
      const res = await checkBackendHealth();
      setBackendHealth({
        state: 'online',
        message: res.message || 'PhishShield AI Backend is running',
        lastCheckedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Detection engine unreachable at http://127.0.0.1:8000';
      setBackendHealth({
        state: 'offline',
        message: msg,
        lastCheckedAt: new Date().toISOString(),
      });
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const setMode = useCallback((nextMode: ScanMode) => {
    setModeState(nextMode);
    setError(null);
    setErrorType(null);
    setInputValue('');
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setErrorType(null);
  }, []);

  const clearResult = useCallback(() => {
    setCurrentResult(null);
  }, []);

  const loadSample = useCallback(
    (kind: 'safe' | 'phishing') => {
      setError(null);
      setErrorType(null);
      setInputValue(SAMPLE_INPUTS[mode][kind].content);
    },
    [mode],
  );

  const runScan = useCallback(
    async (overrideContent?: string) => {
      const rawContent = (overrideContent ?? inputValue).trim();

      if (!rawContent) {
        setError(
          mode === 'url'
            ? 'Enter a URL (e.g. https://example.com) before scanning.'
            : 'Paste an email or message snippet before scanning.',
        );
        setErrorType('validation');
        return;
      }

      setError(null);
      setErrorType(null);
      setIsScanning(true);

      const startedAt = performance.now();

      try {
        const response = await analyzeTarget({
          content: rawContent,
          is_url: mode === 'url',
        });

        const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
        const clampedScore = Math.max(0, Math.min(100, Math.round(response.risk_score)));

        const result: ScanResult = {
          id:
            typeof crypto !== 'undefined' && 'randomUUID' in crypto
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          target: rawContent,
          mode,
          isUrl: mode === 'url',
          rawStatus: response.status,
          verdict: normalizeVerdict(response.status, clampedScore),
          riskScore: clampedScore,
          reasons: response.reasons,
          scannedAt: new Date().toISOString(),
          latencyMs,
        };

        setCurrentResult(result);
        setScanHistory((prev) => [result, ...prev]);
        setBackendHealth({
          state: 'online',
          message: 'Engine responding normally',
          lastCheckedAt: new Date().toISOString(),
        });
      } catch (err) {
        if (err instanceof ScannerApiError) {
          setError(err.message);
          setErrorType(err.code === 'OFFLINE' ? 'offline' : 'server');
          if (err.code === 'OFFLINE') {
            setBackendHealth({
              state: 'offline',
              message: err.message,
              lastCheckedAt: new Date().toISOString(),
            });
          }
        } else {
          setError('Unexpected error occurred while scanning target.');
          setErrorType('server');
        }
      } finally {
        setIsScanning(false);
      }
    },
    [inputValue, mode],
  );

  const clearHistory = useCallback(() => {
    setScanHistory([]);
  }, []);

  const selectHistoryItem = useCallback((result: ScanResult) => {
    setCurrentResult(result);
    setModeState(result.mode);
    setInputValue(result.target);
    setActiveTab('scanner');
  }, []);

  const value = useMemo<ScannerContextValue>(
    () => ({
      mode,
      inputValue,
      activeTab,
      isScanning,
      currentResult,
      scanHistory,
      error,
      errorType,
      backendHealth,
      setMode,
      setInputValue,
      setActiveTab,
      loadSample,
      runScan,
      clearResult,
      clearError,
      refreshHealth,
      clearHistory,
      selectHistoryItem,
    }),
    [
      mode,
      inputValue,
      activeTab,
      isScanning,
      currentResult,
      scanHistory,
      error,
      errorType,
      backendHealth,
      setMode,
      loadSample,
      runScan,
      clearResult,
      clearError,
      refreshHealth,
      clearHistory,
      selectHistoryItem,
    ],
  );

  return <ScannerContext.Provider value={value}>{children}</ScannerContext.Provider>;
}
