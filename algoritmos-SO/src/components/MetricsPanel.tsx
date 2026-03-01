import { useSimulator } from '../store/simulatorStore';
import type { AlgorithmId } from '../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function MetricRow({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 py-1.5 border-b border-neutral-900 last:border-0">
      <span className="text-neutral-600 text-[11px] leading-tight font-mono">{label}</span>
      <span className="text-neutral-300 text-[11px] font-mono font-bold shrink-0">
        {value}
        {sub && <span className="text-neutral-600 font-normal ml-1">{sub}</span>}
      </span>
    </div>
  );
}

function SectionCard({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div className="border bg-black overflow-hidden" style={{ borderColor: color + '33' }}>
      <div className="px-3 py-2 border-b" style={{ borderColor: color + '22', background: color + '0a' }}>
        <h3 className="text-[10px] font-bold uppercase tracking-widest font-mono" style={{ color }}>
          // {title}
        </h3>
      </div>
      <div className="px-3 py-1">{children}</div>
    </div>
  );
}

function extraInterruptLabel(algorithm: AlgorithmId): string {
  switch (algorithm) {
    case 'CLOCK': return 'Pasos buscando víctima (clock hand)';
    case 'NRU':   return 'Resets de bit R (ticks NRU)';
    default:      return 'Interrupciones extra del algoritmo';
  }
}

// ─── Componente principal ──────────────────────────────────────────────────────

export function MetricsPanel() {
  const { state } = useSimulator();
  const { metrics, algorithm, isConfigured } = state;

  if (!isConfigured || !metrics) {
    return (
      <div className="border border-neutral-800 bg-[#0d0d0d] px-4 py-6 text-center text-neutral-700 text-xs font-mono">
        // ejecuta la simulación para ver las métricas detalladas
      </div>
    );
  }

  const m = metrics;

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d] overflow-hidden">

      <div className="px-4 py-2 border-b border-neutral-800">
        <span className="text-green-500 text-xs font-bold">// MÉTRICAS DEL SIMULADOR</span>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

          {/* ── Recursos ── */}
          <SectionCard title="Recursos Utilizados" color="#818cf8">
            <MetricRow label="Frames asignados"       value={m.framesAllocated}   sub="frames" />
            <MetricRow label="Páginas únicas"         value={m.uniquePagesTotal}  sub="páginas" />
            <MetricRow label="Pico frames ocupados"   value={m.peakFramesOccupied} sub="frames" />
            <MetricRow label="Reemplazos realizados"  value={m.pagesEvicted}      sub="eviccionadas" />
            <MetricRow label="Memoria simulada"       value={m.memorySimulatedKB} sub="KB" />
          </SectionCard>

          {/* ── Tiempo de ejecución ── */}
          <SectionCard title="Tiempo de Ejecución" color="#22d3ee">
            <MetricRow label="Tiempo de cómputo"  value={m.executionTimeMs.toFixed(3)} sub="ms" />
            <MetricRow
              label="Rendimiento"
              value={m.referencesPerMs > 0 ? m.referencesPerMs.toFixed(1) : '—'}
              sub={m.referencesPerMs > 0 ? 'refs/ms' : ''}
            />
            <MetricRow label="Referencias totales" value={m.totalSteps}  sub="pasos" />
            <MetricRow label="Fallos de página"    value={m.totalFaults} sub={`(${((m.totalFaults / m.totalSteps) * 100).toFixed(1)}%)`} />
            <MetricRow label="Aciertos"            value={m.totalHits}   sub={`(${((m.totalHits / m.totalSteps) * 100).toFixed(1)}%)`} />
          </SectionCard>

          {/* ── Llamadas al sistema ── */}
          <SectionCard title="Llamadas al Sistema" color="#f59e0b">
            <MetricRow label="Syscalls totales"  value={m.totalSyscalls} />
            <MetricRow label="Lecturas de disco" value={m.diskReads} />
            <div className="mt-2 mb-2 px-2 py-2 border border-amber-500/20 bg-amber-500/5 text-[11px] text-amber-400/70 leading-relaxed font-mono">
              // Cada fallo genera una syscall (trap) y una lectura de disco.
            </div>
          </SectionCard>

          {/* ── Interrupciones ── */}
          <SectionCard title="Interrupciones" color="#a78bfa">
            <MetricRow label="Page fault interrupts"          value={m.pageFaultInterrupts} />
            <MetricRow label={extraInterruptLabel(algorithm)} value={m.extraInterrupts} />
            <MetricRow label="Total interrupciones"           value={m.totalInterrupts} />
            {(algorithm === 'CLOCK' || algorithm === 'NRU') && (
              <div className="mt-2 mb-2 px-2 py-2 border border-violet-500/20 bg-violet-500/5 text-[11px] text-violet-400/70 leading-relaxed font-mono">
                {algorithm === 'CLOCK'
                  ? '// CLOCK genera interrupciones extra al avanzar el puntero.'
                  : '// NRU genera interrupciones periódicas para resetear bits R.'}
              </div>
            )}
          </SectionCard>

        </div>
      </div>
    </div>
  );
}
