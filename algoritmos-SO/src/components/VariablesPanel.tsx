import { useSimulator } from '../store/simulatorStore';
import type {
  AlgorithmVariables, FIFOVariables, LRUVariables,
  NRUVariables, OPTVariables, CLOCKVariables, LFUVariables, MFUVariables,
} from '../types';

export function VariablesPanel() {
  const { state } = useSimulator();

  if (!state.isConfigured || state.snapshots.length === 0) {
    return (
      <div className="border border-neutral-800 bg-[#0d0d0d] flex items-center justify-center min-h-28 p-6">
        <p className="text-neutral-700 text-xs font-mono">
          las variables del algoritmo se mostrarán aquí_
        </p>
      </div>
    );
  }

  const snap = state.snapshots[state.currentStep];

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d] overflow-hidden">
      <div className="px-4 py-2 border-b border-neutral-800">
        <span className="text-green-500 text-xs font-bold">
          // VARIABLES — {state.algorithm}
        </span>
      </div>
      <div className="p-4">
        <VariablesContent vars={snap.variables} />
      </div>
    </div>
  );
}

function VariablesContent({ vars }: { vars: AlgorithmVariables }) {
  switch (vars.type) {
    case 'FIFO':  return <FIFOVars  vars={vars} />;
    case 'LRU':   return <LRUVars   vars={vars} />;
    case 'NRU':   return <NRUVars   vars={vars} />;
    case 'OPT':   return <OPTVars   vars={vars} />;
    case 'CLOCK': return <CLOCKVars vars={vars} />;
    case 'LFU':   return <LFUVars   vars={vars} />;
    case 'MFU':   return <MFUVars   vars={vars} />;
  }
}

// ── Subcomponentes por algoritmo ────────────────────────────────────────────

function FIFOVars({ vars }: { vars: FIFOVariables }) {
  return (
    <div className="space-y-3">
      <KV label="POINTER" value={`Frame ${vars.pointer}`} color="blue" />
      <div>
        <SectionLabel>COLA DE LLEGADA (próximo reemplazo = primero)</SectionLabel>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {vars.queue.length === 0
            ? <EmptyMsg>vacía</EmptyMsg>
            : vars.queue.map((p, i) => <Chip key={i} color="blue">{p}</Chip>)}
        </div>
      </div>
      <Explainer>
        FIFO reemplaza la página que lleva más tiempo en memoria, sin importar cuántas veces fue usada.
      </Explainer>
    </div>
  );
}

function LRUVars({ vars }: { vars: LRUVariables }) {
  const minT = Math.min(...vars.timestamps.filter(t => t.page !== null).map(t => t.lastUsed));
  const maxT = Math.max(...vars.timestamps.map(t => t.lastUsed), 1);

  return (
    <div className="space-y-3">
      <SectionLabel>TIMESTAMP DE ÚLTIMO USO</SectionLabel>
      <div className="space-y-1.5">
        {vars.timestamps.map((t, i) => {
          const isLRU = t.page !== null && t.lastUsed === minT;
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-600 w-14 shrink-0 font-mono">F{i}</span>
              <span className="text-xs font-bold font-mono text-violet-400 w-12 shrink-0">
                {t.page !== null ? `P${t.page}` : '—'}
              </span>
              <div className="flex-1 bg-neutral-900 border border-neutral-800 h-2 overflow-hidden">
                <div
                  className="bg-violet-500 h-full transition-all duration-500"
                  style={{ width: t.page !== null ? `${(t.lastUsed / maxT) * 100}%` : '0%' }}
                />
              </div>
              <span className="text-[11px] font-mono text-violet-400 w-8 text-right shrink-0">
                t={t.lastUsed}
              </span>
              {isLRU && <Badge color="red">LRU</Badge>}
            </div>
          );
        })}
      </div>
      <Explainer>
        Se reemplaza el frame con el timestamp más pequeño (menos recientemente usado).
      </Explainer>
    </div>
  );
}

function NRUVars({ vars }: { vars: NRUVariables }) {
  const classBorder = [
    'border-emerald-500/40 text-emerald-300',
    'border-yellow-500/40 text-yellow-300',
    'border-orange-500/40 text-orange-300',
    'border-red-500/40 text-red-300',
  ];
  const classLabel = ['C0: R=0,M=0', 'C1: R=0,M=1', 'C2: R=1,M=0', 'C3: R=1,M=1'];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <KV label="RESETS BIT R" value={`${vars.tickCount}×`} color="yellow" />
        {vars.selectedClass !== null && (
          <KV label="CLASE VÍCTIMA" value={classLabel[vars.selectedClass]} color="red" />
        )}
      </div>

      <div>
        <SectionLabel>ESTADO DE BITS POR FRAME</SectionLabel>
        <div className="mt-2 space-y-1">
          {vars.frames.map((f, i) => (
            <div key={i} className="flex items-center gap-2 font-mono text-[11px]">
              <span className="text-neutral-600 w-6 shrink-0">F{i}</span>
              <span className="text-amber-300 w-10 shrink-0">
                {f.page !== null ? `P${f.page}` : '—'}
              </span>
              <span className={`px-1.5 py-0.5 border ${f.bitR ? 'border-amber-500/50 text-amber-300' : 'border-neutral-800 text-neutral-700'}`}>
                R={f.bitR ? 1 : 0}
              </span>
              <span className={`px-1.5 py-0.5 border ${f.bitM ? 'border-orange-500/50 text-orange-300' : 'border-neutral-800 text-neutral-700'}`}>
                M={f.bitM ? 1 : 0}
              </span>
              {f.page !== null && (
                <span className={`px-1.5 py-0.5 border ${classBorder[f.class]}`}>
                  C{f.class}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <Explainer>
        NRU selecciona la clase más baja disponible (C0 &gt; C1 &gt; C2 &gt; C3).
        El bit R se resetea periódicamente.
      </Explainer>
    </div>
  );
}

function OPTVars({ vars }: { vars: OPTVariables }) {
  return (
    <div className="space-y-3">
      <SectionLabel>PRÓXIMO USO DE CADA PÁGINA</SectionLabel>
      <div className="space-y-1 font-mono text-[11px]">
        {vars.nextUse.map((n, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-neutral-600 w-6 shrink-0">F{i}</span>
            <span className="text-emerald-300 w-10 shrink-0">
              {n.page !== null ? `P${n.page}` : '—'}
            </span>
            <span className={`flex-1 ${n.nextAt === 'Nunca' ? 'text-red-400' : 'text-emerald-300'}`}>
              {n.nextAt}
            </span>
            {n.nextAt === 'Nunca' && <Badge color="red">VÍCTIMA</Badge>}
          </div>
        ))}
      </div>
      <Explainer>
        OPT reemplaza la página cuyo próximo uso sea el más lejano (o que no se usará más).
        Es teóricamente óptimo pero requiere conocimiento del futuro.
      </Explainer>
    </div>
  );
}

function CLOCKVars({ vars }: { vars: CLOCKVariables }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <KV label="PUNTERO" value={`Frame ${vars.pointer}`} color="orange" />
        {vars.stepsToReplace > 0 && (
          <KV label="FRAMES RECORRIDOS" value={String(vars.stepsToReplace)} color="red" />
        )}
      </div>

      <div>
        <SectionLabel>BIT DE 2ª OPORTUNIDAD</SectionLabel>
        <div className="mt-2 flex flex-wrap gap-2">
          {vars.frames.map((f, i) => {
            const isPointer = vars.pointer === i;
            return (
              <div key={i} className={`
                border p-2.5 text-center min-w-[60px] transition-colors
                ${f.secondChanceBit ? 'border-orange-500/50 bg-orange-500/5' : 'border-neutral-800 bg-black'}
                ${isPointer ? 'ring-1 ring-white/20' : ''}
              `}>
                <p className="text-[10px] text-neutral-600 font-mono mb-1">F{i}</p>
                <p className="font-black text-sm text-orange-300 font-mono">{f.page !== null ? f.page : '—'}</p>
                <p className={`text-[10px] font-mono mt-1 font-bold
                  ${f.secondChanceBit ? 'text-orange-400' : 'text-neutral-700'}`}>
                  b={f.secondChanceBit ? '1' : '0'}
                </p>
                {isPointer && <p className="text-orange-400 text-xs mt-0.5">▼</p>}
              </div>
            );
          })}
        </div>
      </div>
      <Explainer>
        El puntero recorre los frames en círculo. Si bit=1 lo resetea (segunda oportunidad).
        Si bit=0 reemplaza ese frame.
      </Explainer>
    </div>
  );
}

function LFUVars({ vars }: { vars: LFUVariables }) {
  const maxFreq = Math.max(...vars.frequencies.map(f => f.freq), 1);
  const minFreq = Math.min(...vars.frequencies.filter(f => f.page !== null).map(f => f.freq), Infinity);

  return (
    <div className="space-y-3">
      <SectionLabel>FRECUENCIA DE USO POR FRAME</SectionLabel>
      <div className="space-y-1.5">
        {vars.frequencies.map((f, i) => {
          const isVictim = f.page !== null && f.freq === minFreq;
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-600 w-6 shrink-0 font-mono">F{i}</span>
              <span className="text-xs font-bold font-mono text-pink-300 w-10 shrink-0">
                {f.page !== null ? `P${f.page}` : '—'}
              </span>
              <div className="flex-1 bg-neutral-900 border border-neutral-800 h-3 overflow-hidden">
                <div
                  className="bg-pink-600 h-full transition-all duration-500 flex items-center justify-end pr-1"
                  style={{ width: f.page !== null ? `${(f.freq / maxFreq) * 100}%` : '0%', minWidth: f.page !== null && f.freq > 0 ? '18px' : '0' }}
                >
                  {f.page !== null && f.freq > 0 && (
                    <span className="text-[9px] text-white font-bold">{f.freq}</span>
                  )}
                </div>
              </div>
              {isVictim && <Badge color="red">LFU</Badge>}
            </div>
          );
        })}
      </div>
      <Explainer>
        LFU reemplaza el frame con menor frecuencia de acceso. Empate: desempate por LRU.
      </Explainer>
    </div>
  );
}

function MFUVars({ vars }: { vars: MFUVariables }) {
  const maxFreq = Math.max(...vars.frequencies.filter(f => f.page !== null).map(f => f.freq), 1);
  const victim = vars.frequencies
    .filter(f => f.page !== null)
    .reduce<{ freq: number } | null>((acc, f) => {
      if (!acc || f.freq > acc.freq) return f;
      return acc;
    }, null);
  const victimFreq = victim?.freq ?? -1;

  return (
    <div className="space-y-3">
      <SectionLabel>FRECUENCIA DE USO POR FRAME</SectionLabel>
      <div className="space-y-1.5">
        {vars.frequencies.map((f, i) => {
          const isVictim = f.page !== null && f.freq === victimFreq;
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-600 w-6 shrink-0 font-mono">F{i}</span>
              <span className="text-xs font-bold font-mono text-teal-300 w-10 shrink-0">
                {f.page !== null ? `P${f.page}` : '—'}
              </span>
              <div className="flex-1 bg-neutral-900 border border-neutral-800 h-3 overflow-hidden">
                <div
                  className="bg-teal-600 h-full transition-all duration-500 flex items-center justify-end pr-1"
                  style={{ width: f.page !== null ? `${(f.freq / maxFreq) * 100}%` : '0%', minWidth: f.page !== null && f.freq > 0 ? '18px' : '0' }}
                >
                  {f.page !== null && f.freq > 0 && (
                    <span className="text-[9px] text-white font-bold">{f.freq}</span>
                  )}
                </div>
              </div>
              {isVictim && <Badge color="red">MFU</Badge>}
            </div>
          );
        })}
      </div>
      <Explainer>
        MFU reemplaza el frame con mayor frecuencia de acceso. Empate: desempate por LRU.
      </Explainer>
    </div>
  );
}

// ── Primitivos de UI ────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest">
      {children}
    </p>
  );
}

function KV({ label, value, color }: { label: string; value: string; color: string }) {
  const map: Record<string, string> = {
    blue:   'text-blue-300 border-blue-500/30',
    purple: 'text-violet-300 border-violet-500/30',
    yellow: 'text-amber-300 border-amber-500/30',
    green:  'text-emerald-300 border-emerald-500/30',
    orange: 'text-orange-300 border-orange-500/30',
    red:    'text-red-300 border-red-500/30',
    pink:   'text-pink-300 border-pink-500/30',
  };
  return (
    <div className="flex items-center justify-between gap-4 py-1.5 px-3
                    bg-black border border-neutral-800">
      <span className="text-[11px] text-neutral-600 uppercase tracking-widest">{label}</span>
      <span className={`text-xs font-bold font-mono px-2 py-0.5 border ${map[color] ?? map.blue}`}>
        {value}
      </span>
    </div>
  );
}

function Badge({ children, color }: { children: React.ReactNode; color: 'red' | 'green' | 'blue' }) {
  const map = {
    red:   'border-red-500/40 text-red-400',
    green: 'border-emerald-500/40 text-emerald-400',
    blue:  'border-blue-500/40 text-blue-400',
  };
  return (
    <span className={`shrink-0 text-[10px] font-bold border px-1.5 py-0.5 font-mono ${map[color]}`}>
      {children}
    </span>
  );
}

function Chip({ children, color }: { children: React.ReactNode; color: string }) {
  const map: Record<string, string> = {
    blue: 'border-blue-500/30 text-blue-300',
  };
  return (
    <span className={`border px-2.5 py-1 text-sm font-mono font-bold bg-black ${map[color] ?? map.blue}`}>
      {children}
    </span>
  );
}

function EmptyMsg({ children }: { children: React.ReactNode }) {
  return <span className="text-neutral-700 text-sm font-mono">{children}</span>;
}

function Explainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-3 bg-black border border-neutral-800">
      <p className="text-[11px] text-neutral-600 leading-relaxed font-mono">
        <span className="text-neutral-700">// </span>{children}
      </p>
    </div>
  );
}
