import type { DisplayVerdict, ScanResult } from '../types/scanner';

export type SignalSeverity = 'positive' | 'low' | 'medium' | 'high';

export interface ClassifiedSignal {
  rawReason: string;
  category: string;
  severity: SignalSeverity;
}

export interface ScannerMetrics {
  totalScanned: number;
  threatsDetected: number;
  phishingCount: number;
  suspiciousCount: number;
  safeCount: number;
  averageRiskScore: number;
  urlCount: number;
  textCount: number;
}

/**
 * Categorizes an actual backend `reasons[]` string for structured Dark Protocol display
 * without inventing or altering any backend fields.
 */
export function classifySignal(reason: string): ClassifiedSignal {
  const text = reason.toLowerCase();

  if (text.includes('whitelist')) {
    return { rawReason: reason, category: 'Trusted Whitelist', severity: 'positive' };
  }
  if (text.includes('no suspicious patterns')) {
    return { rawReason: reason, category: 'Baseline Check', severity: 'positive' };
  }
  if (text.includes('typosquatting') || text.includes('impersonate')) {
    return { rawReason: reason, category: 'Brand Spoofing', severity: 'high' };
  }
  if (text.includes('raw ip')) {
    return { rawReason: reason, category: 'IP Address Host', severity: 'high' };
  }
  if (text.includes("'@'")) {
    return { rawReason: reason, category: 'URL Obfuscation', severity: 'high' };
  }
  if (text.includes('http instead of secure https')) {
    return { rawReason: reason, category: 'Transport / SSL', severity: 'medium' };
  }
  if (text.includes('subdomain')) {
    return { rawReason: reason, category: 'Domain Structure', severity: 'medium' };
  }
  if (text.includes('length exceeds')) {
    return { rawReason: reason, category: 'URL Length', severity: 'low' };
  }
  if (text.includes('urgent keywords')) {
    return { rawReason: reason, category: 'Social Engineering', severity: 'medium' };
  }
  if (text.includes('machine learning') || text.includes('ml confidence')) {
    return { rawReason: reason, category: 'ML Classifier', severity: 'high' };
  }

  return { rawReason: reason, category: 'Detection Signal', severity: 'medium' };
}

export function getVerdictExplanation(result: ScanResult): string {
  const verdict: DisplayVerdict = result.verdict;
  if (verdict === 'Safe') {
    if (result.riskScore > 0) {
      return 'Minor heuristic notes were observed, but overall rule and ML scoring indicate this target is safe.';
    }
    return 'All heuristic checks passed and the ML model detected no structural phishing indicators.';
  }
  if (verdict === 'Suspicious') {
    return 'Hybrid scoring flagged anomalous patterns or urgency cues. Verify the sender and domain independently before interacting.';
  }
  return 'High-confidence phishing indicators triggered across detection rules and/or ML analysis. Avoid opening links or entering credentials.';
}

export function computeScannerMetrics(history: ScanResult[]): ScannerMetrics {
  let phishingCount = 0;
  let suspiciousCount = 0;
  let safeCount = 0;
  let urlCount = 0;
  let textCount = 0;
  let totalScore = 0;

  for (const item of history) {
    if (item.verdict === 'Phishing') phishingCount += 1;
    else if (item.verdict === 'Suspicious') suspiciousCount += 1;
    else safeCount += 1;

    if (item.isUrl) urlCount += 1;
    else textCount += 1;

    totalScore += item.riskScore;
  }

  const totalScanned = history.length;
  const threatsDetected = phishingCount + suspiciousCount;
  const averageRiskScore = totalScanned > 0 ? Math.round(totalScore / totalScanned) : 0;

  return {
    totalScanned,
    threatsDetected,
    phishingCount,
    suspiciousCount,
    safeCount,
    averageRiskScore,
    urlCount,
    textCount,
  };
}

export function formatScanTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
