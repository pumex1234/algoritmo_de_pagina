import { useSimulator } from '../store/simulatorStore';
import { runOPT } from '../algorithms';

export function StatsPanel() {
  const { state } = useSimulator();

  if (!state.isConfigured || state.snapshots.length === 0) {
    return (
      <div className="border border-neutral-800 bg-[#0d0d0d] min-h-24 flex items-center justify-center p-6">
        <p className="text-neutral-700 text-xs font-mono">las estadísticas aparecerán aquí_</p>
      </div>
    );
  }

  const snap       = state.snapshots[state.currentStep];
  const totalSteps = state.snapshots.length;
  const curSteps   = state.currentStep + 1;

  const faults    = snap.cumulativeFaults;
  const hits      = snap.cumulativeHits;
  const faultRate = (faults / curSteps) * 100;
  const hitRate   = (hits   / curSteps) * 100;

  const lastSnap    = state.snapshots[totalSteps - 1];
  const totalFaults = lastSnap.cumulativeFaults;
  const totalHits   = lastSnap.cumulativeHits;

  const uniquePages  = new Set(state.pageSequence).size;
  const minFaults    = uniquePages;

  const optSnapshots = state.algorithm !== 'OPT'
    ? runOPT(state.pageSequence, state.frameCount)
    : state.snapshots;
  const optFaults    = optSnapshots[optSnapshots.length - 1].cumulativeFaults;

  const effVsOpt = totalFaults > 0
    ? Math.min((optFaults / totalFaults) * 100, 100)
    : 100;

  const totalFaultRate = (totalFaults / totalSteps) * 100;
  const totalHitRate   = (totalHits   / totalSteps) * 100;

  const isOPT = state.algorithm === 'OPT';

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d] overflow-hidden">

      <div className="px-4 py-2 border-b border-neutral-800">
        <span className="text-green-500 text-xs font-bold">// ESTADÍSTICAS</span>
      </div>

      <div className="p-4 space-y-4">

        {/* ── Contadores al paso actual ── */}
        <div>
          <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-2">
            PASO {curSteps}/{totalSteps}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <StatCard label="FALLOS" value={faults}   color="red" />
            <StatCard label="HITS"   value={hits}     color="cyan" />
            <StatCard label="PASOS"  value={curSteps} color="neutral" />
          </div>
        </div>

        {/* ── Barras dinámicas ── */}
        <div className="space-y-2">
          <TermBar label="FAULT RATE" percent={faultRate} color="bg-red-500" textColor="text-red-400" />
          <TermBar label="HIT RATE"   percent={hitRate}   color="bg-cyan-500" textColor="text-cyan-400" />
        </div>

        {/* ── Resumen total ── */}
        <div className="border-t border-neutral-800 pt-3 space-y-3">
          <p className="text-[10px] text-neutral-600 uppercase tracking-widest">
            TOTAL — {totalSteps} REFS
          </p>

          <div className="grid grid-cols-2 gap-2">
            <div className="bg-black border border-neutral-800 p-2.5 text-center">
              <p className="text-red-400 font-black text-2xl">{totalFaults}</p>
              <p className="text-neutral-600 text-[10px] mt-0.5 uppercase tracking-widest">Fallos</p>
            </div>
            <div className="bg-black border border-neutral-800 p-2.5 text-center">
              <p className="text-cyan-400 font-black text-2xl">{totalHits}</p>
              <p className="text-neutral-600 text-[10px] mt-0.5 uppercase tracking-widest">Hits</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <TermBar label="FAULT RATE TOTAL" percent={totalFaultRate} color="bg-red-500"  textColor="text-red-400" />
            <TermBar label="HIT RATE TOTAL"   percent={totalHitRate}   color="bg-cyan-500" textColor="text-cyan-400" />
          </div>

          {/* Referencia vs piso teórico */}
          <div className="bg-black border border-neutral-800 p-3 space-y-1.5">
            <InfoRow label="PÁGINAS ÚNICAS"     value={String(uniquePages)}  />
            <InfoRow label="FALLOS MÍNIMOS"      value={String(minFaults)}   />
            <InfoRow label="FALLOS OPT"          value={String(optFaults)}   valueColor="text-emerald-400" />
            <InfoRow label="FALLOS ESTE ALGO"    value={String(totalFaults)} valueColor={isOPT ? 'text-emerald-400' : 'text-red-400'} />
          </div>

          {/* Eficiencia vs OPT */}
          <div className="bg-black border border-neutral-800 p-3 text-center">
            <p className="text-[10px] text-neutral-600 uppercase tracking-widest mb-1">
              EFICIENCIA VS OPT
            </p>
            <p className={`font-black text-3xl ${
              effVsOpt >= 90 ? 'text-emerald-400' :
              effVsOpt >= 70 ? 'text-yellow-400' :
              effVsOpt >= 50 ? 'text-orange-400' : 'text-red-400'
            }`}>
              {effVsOpt.toFixed(1)}%
            </p>
            <p className="text-[10px] text-neutral-700 mt-1">
              {isOPT
                ? '// este ES el algoritmo óptimo'
                : `OPT=${optFaults} fallos · este=${totalFaults}`}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorMap: Record<string, string> = {
    red:     'text-red-400 border-red-900/60 bg-black',
    cyan:    'text-cyan-400 border-cyan-900/60 bg-black',
    neutral: 'text-neutral-300 border-neutral-800 bg-black',
  };
  return (
    <div className={`border p-2.5 text-center ${colorMap[color]}`}>
      <p className="font-black text-xl">{value}</p>
      <p className="text-[10px] text-neutral-600 mt-0.5 uppercase tracking-widest">{label}</p>
    </div>
  );
}

function TermBar({ label, percent, color, textColor }: { label: string; percent: number; color: string; textColor: string }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-1">
        <span className="text-neutral-600 uppercase tracking-widest">{label}</span>
        <span className={`font-mono font-bold ${textColor}`}>{percent.toFixed(1)}%</span>
      </div>
      <div className="w-full bg-neutral-900 border border-neutral-800 h-2">
        <div
          className={`${color} h-full transition-all duration-500`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function InfoRow({ label, value, valueColor = 'text-neutral-400' }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="flex justify-between text-[11px]">
      <span className="text-neutral-600">{label}</span>
      <span className={`font-mono font-bold ${valueColor}`}>{value}</span>
    </div>
  );
}
