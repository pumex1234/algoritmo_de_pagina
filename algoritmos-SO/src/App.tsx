import { SimulatorProvider } from './store/simulatorStore';
import { ConfigPanel } from './components/ConfigPanel';
import { FrameTable } from './components/FrameTable';
import { StepControls } from './components/StepControls';
import { VariablesPanel } from './components/VariablesPanel';
import { StatsPanel } from './components/StatsPanel';
import { MetricsPanel } from './components/MetricsPanel';

function AppContent() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-green-400 font-mono flex flex-col">

      {/* ── Header ── */}
      <header className="shrink-0 border-b border-neutral-800 bg-[#0d0d0d] sticky top-0 z-30">
        <div className="max-w-screen-xl mx-auto px-4 h-9 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-green-500 font-bold">root@so</span>
            <span className="text-neutral-600">:</span>
            <span className="text-cyan-400">~/paginacion</span>
            <span className="text-neutral-500">$</span>
            <span className="text-neutral-300 ml-1">./simulador --interactive</span>
            <span className="text-green-400 cursor-blink ml-0.5">▌</span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-[11px] text-neutral-700">
            <span>FIFO</span>
            <span>LRU</span>
            <span>NRU</span>
            <span>OPT</span>
            <span>CLOCK</span>
            <span>LFU</span>
            <span>MFU</span>
          </div>
        </div>
      </header>

      {/* ── Layout principal: top-down ── */}
      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-4 flex flex-col gap-3">
        <ConfigPanel />
        <FrameTable />
        <StepControls />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <VariablesPanel />
          <StatsPanel />
        </div>
        <MetricsPanel />
      </main>

      <footer className="shrink-0 border-t border-neutral-800 py-2 text-center text-[10px] text-neutral-700 font-mono">
        // simulador interactivo de algoritmos de reemplazo de páginas — sistemas operativos //
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SimulatorProvider>
      <AppContent />
    </SimulatorProvider>
  );
}
