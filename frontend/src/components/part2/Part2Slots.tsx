import type { ScanResult } from '../../types/scanner';
import { ScanHistoryPanel } from './ScanHistoryPanel';
import { SummaryStatsPanel } from './SummaryStatsPanel';
import { ThreatExplainabilityPanel } from './ThreatExplainabilityPanel';

export function ExplainabilitySlot({ result }: { result: ScanResult }) {
  return <ThreatExplainabilityPanel result={result} />;
}

export function HistoryViewSlot() {
  return <ScanHistoryPanel />;
}

export function SummaryStatsSlot() {
  return <SummaryStatsPanel />;
}
