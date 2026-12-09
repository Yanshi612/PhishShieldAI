export type ScanMode = 'url' | 'text';

export type ActiveNavTab = 'scanner' | 'history' | 'analytics';

/** Raw status strings returned by the FastAPI /analyze endpoint */
export type BackendVerdict = 'Safe' | 'Suspicious' | 'Dangerous';

/** Normalized UI verdict classification */
export type DisplayVerdict = 'Safe' | 'Suspicious' | 'Phishing';

export interface AnalyzeRequest {
  content: string;
  is_url: boolean;
}

export interface AnalyzeResponse {
  status: BackendVerdict | string;
  risk_score: number;
  reasons: string[];
}

export interface HealthResponse {
  message: string;
  status: string;
}

export interface ScanResult {
  id: string;
  target: string;
  mode: ScanMode;
  isUrl: boolean;
  rawStatus: string;
  verdict: DisplayVerdict;
  riskScore: number;
  reasons: string[];
  scannedAt: string;
  latencyMs: number;
}

export interface BackendHealth {
  state: 'checking' | 'online' | 'offline';
  message: string;
  lastCheckedAt: string | null;
}

export type ScannerErrorType = 'validation' | 'offline' | 'server' | null;

export interface ScannerContextValue {
  mode: ScanMode;
  inputValue: string;
  activeTab: ActiveNavTab;
  isScanning: boolean;
  currentResult: ScanResult | null;
  scanHistory: ScanResult[];
  error: string | null;
  errorType: ScannerErrorType;
  backendHealth: BackendHealth;
  setMode: (mode: ScanMode) => void;
  setInputValue: (value: string) => void;
  setActiveTab: (tab: ActiveNavTab) => void;
  loadSample: (kind: 'safe' | 'phishing') => void;
  runScan: (overrideContent?: string) => Promise<void>;
  clearResult: () => void;
  clearError: () => void;
  refreshHealth: () => Promise<void>;
  clearHistory: () => void;
  selectHistoryItem: (result: ScanResult) => void;
}
