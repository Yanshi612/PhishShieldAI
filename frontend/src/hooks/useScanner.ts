import { useContext } from 'react';
import { ScannerContext } from '../context/scannerContextObject';
import type { ScannerContextValue } from '../types/scanner';

export function useScanner(): ScannerContextValue {
  const ctx = useContext(ScannerContext);
  if (!ctx) {
    throw new Error('useScanner must be used within a ScannerProvider');
  }
  return ctx;
}
