import { useSimulator, useSimulatorActions } from '../store/simulatorStore';

const SPEEDS = [
  { label: '0.5×', ms: 2000 },
  { label: '1×',   ms: 1000 },
  { label: '2×',   ms: 500  },
  { label: '4×',   ms: 250  },
];

export function StepControls() {
  const { state } = useSimulator();
  const { stepBackward, stepForward, goToStart, goToEnd, togglePlay, setSpeed, goToStep } = useSimulatorActions();

  const off     = !state.isConfigured || state.snapshots.length === 0;
  const atStart = state.currentStep <= 0;
  const atEnd   = state.currentStep >= state.snapshots.length - 1;

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d]">

      {/* Header */}
      <div className="px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
        <span className="text-green-500 text-xs font-bold">// CONTROLES</span>
        {state.isConfigured && (
          <span className="text-[11px] font-mono text-neutral-600">
            PASO {state.currentStep + 1} / {state.snapshots.length}
          </span>
        )}
      </div>

      <div className="px-4 py-3 flex flex-wrap items-center gap-4">

        {/* ── Botones de navegación ── */}
        <div className="flex items-center gap-1.5">
          <NavBtn onClick={goToStart}    disabled={off || atStart} title="Ir al inicio">⏮</NavBtn>
          <NavBtn onClick={stepBackward} disabled={off || atStart} title="Paso anterior">◀</NavBtn>

          {/* Play / Pause */}
          <button
            onClick={togglePlay}
            disabled={off || atEnd}
            title={state.isPlaying ? 'Pausar' : 'Reproducir'}
            className={`
              w-14 h-9 font-bold text-sm transition-all duration-150
              flex items-center justify-center cursor-pointer border
              ${state.isPlaying
                ? 'border-amber-500 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                : 'border-green-500 bg-green-500/10 text-green-300 hover:bg-green-500/20'}
              disabled:border-neutral-800 disabled:bg-transparent disabled:text-neutral-700 disabled:cursor-not-allowed
            `}
          >
            {state.isPlaying ? '⏸' : '▶'}
          </button>

          <NavBtn onClick={stepForward} disabled={off || atEnd}    title="Paso siguiente">▶</NavBtn>
          <NavBtn onClick={goToEnd}     disabled={off || atEnd}    title="Ir al final">⏭</NavBtn>
        </div>

        {/* ── Scrubber ── */}
        {state.isConfigured && state.snapshots.length > 1 && (
          <div className="flex items-center gap-2 flex-1 min-w-40">
            <span className="text-[11px] text-neutral-700 shrink-0">1</span>
            <input
              type="range"
              min={0}
              max={state.snapshots.length - 1}
              value={state.currentStep}
              onChange={e => goToStep(Number(e.target.value))}
              className="flex-1 cursor-pointer h-1"
            />
            <span className="text-[11px] text-neutral-700 shrink-0">{state.snapshots.length}</span>
          </div>
        )}

        {/* ── Velocidad ── */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-neutral-600 uppercase tracking-widest shrink-0">VEL</span>
          <div className="flex gap-1">
            {SPEEDS.map(s => (
              <button
                key={s.ms}
                onClick={() => setSpeed(s.ms)}
                className={`
                  h-9 px-3 text-xs font-bold cursor-pointer transition-all duration-150 border
                  ${state.playSpeed === s.ms
                    ? 'border-green-500 bg-green-500/10 text-green-300'
                    : 'border-neutral-800 bg-black text-neutral-600 hover:border-neutral-600 hover:text-neutral-400'}
                `}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

function NavBtn({
  onClick, disabled, title, children,
}: { onClick: () => void; disabled: boolean; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="
        w-9 h-9 border border-neutral-800 bg-black text-neutral-500 font-bold text-sm
        hover:border-neutral-600 hover:text-green-400 hover:bg-neutral-900
        disabled:opacity-25 disabled:cursor-not-allowed
        transition-all duration-150 cursor-pointer flex items-center justify-center
      "
    >
      {children}
    </button>
  );
}
