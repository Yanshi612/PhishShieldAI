import { SummaryStatsBar } from './components/analytics/SummaryStatsBar';
import { HeroSection } from './components/layout/HeroSection';
import { Navbar } from './components/layout/Navbar';
import { HistoryViewSlot, SummaryStatsSlot } from './components/part2/Part2Slots';
import { ScannerPanel } from './components/scanner/ScannerPanel';
import { VerdictCard } from './components/scanner/VerdictCard';
import { ScannerProvider } from './context/ScannerContext';
import { useScanner } from './hooks/useScanner';

function AppShell() {
  const { activeTab } = useScanner();

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        <HeroSection />

        {activeTab === 'scanner' && (
          <div className="space-y-6">
            <SummaryStatsBar />
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <ScannerPanel />
              </div>
              <div className="lg:col-span-6">
                <VerdictCard />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && <HistoryViewSlot />}

        {activeTab === 'analytics' && <SummaryStatsSlot />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0B0F17]/80 py-4 text-center font-mono text-xs text-slate-500">
        PhishShield AI · Dark Protocol Threat Detection Console
      </footer>
    </div>
  );
}

export function App() {
  return (
    <ScannerProvider>
      <AppShell />
    </ScannerProvider>
  );
}

export default App;
