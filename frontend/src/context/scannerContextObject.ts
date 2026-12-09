import { createContext } from 'react';
import type { ScannerContextValue } from '../types/scanner';

export const ScannerContext = createContext<ScannerContextValue | null>(null);
