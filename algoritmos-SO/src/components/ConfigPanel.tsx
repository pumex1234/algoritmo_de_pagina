import { useState } from 'react';
import { useSimulator, useSimulatorActions } from '../store/simulatorStore';
import type { AlgorithmId } from '../types';

const ALGORITHMS: { id: AlgorithmId; label: string; description: string }[] = [
  { id: 'FIFO',  label: 'FIFO',  description: 'First In, First Out' },
  { id: 'LRU',   label: 'LRU',   description: 'Least Recently Used' },
  { id: 'NRU',   label: 'NRU',   description: 'Not Recently Used' },
  { id: 'OPT',   label: 'OPT',   description: 'Óptimo (Belady)' },
  { id: 'CLOCK', label: 'CLK',   description: 'Segunda Oportunidad' },
  { id: 'LFU',   label: 'LFU',   description: 'Least Frequently Used' },
  { id: 'MFU',   label: 'MFU',   description: 'Most Frequently Used' },
];

export function ConfigPanel() {
  const { state } = useSimulator();
  const { setAlgorithm, setSequence, setFrameCount, runSimulation, reset } = useSimulatorActions();
  const [inputText, setInputText] = useState(state.pageSequence.join(', '));
  const [error, setError] = useState<string | null>(null);

  function handleSequenceChange(raw: string) {
    setInputText(raw);
    const parts = raw.split(/[\s,;]+/).filter(Boolean);
    if (parts.length === 0) { setError('ingresa al menos una página'); return; }
    const nums = parts.map(Number);
    if (nums.some(isNaN)) { setError('solo se permiten números'); return; }
    setError(null);
    setSequence(nums);
  }

  function handleRun() {
    if (error || state.pageSequence.length === 0) return;
    runSimulation();
  }

  function handleReset() {
    setInputText('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
    setError(null);
    reset();
  }

  const selectedAlgo = ALGORITHMS.find(a => a.id === state.algorithm)!;

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d]">

      {/* Panel header */}
      <div className="px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-green-500 text-xs font-bold">// CONFIG</span>
          <span className="text-neutral-700 text-[11px]">
            — {selectedAlgo.description}
          </span>
        </div>
        <button
          onClick={handleReset}
          className="text-[11px] text-neutral-600 hover:text-green-400 transition-colors cursor-pointer"
        >
          [reset]
        </button>
      </div>

      <div className="p-4 flex flex-col gap-4">

        {/* ── Selector de algoritmo ── */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-neutral-500 text-[11px] uppercase tracking-widest w-12 shrink-0">ALGO</span>
          <span className="text-neutral-700 text-xs shrink-0">&gt;</span>
          <div className="flex flex-wrap gap-1.5">
            {ALGORITHMS.map(alg => {
              const isActive = state.algorithm === alg.id;
              return (
                <button
                  key={alg.id}
                  onClick={() => setAlgorithm(alg.id)}
                  title={alg.description}
                  className={`
                    text-xs font-bold px-3 py-1 border transition-all duration-100 cursor-pointer
                    ${isActive
                      ? 'border-green-500 bg-green-500/10 text-green-300'
                      : 'border-neutral-800 text-neutral-600 hover:border-neutral-600 hover:text-neutral-400'}
                  `}
                >
                  {isActive ? `[${alg.label}]` : alg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Secuencia + Marcos + Botón (row) ── */}
        <div className="flex items-end gap-4 flex-wrap">

          {/* Secuencia */}
          <div className="flex-1 min-w-52">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-neutral-500 text-[11px] uppercase tracking-widest w-12 shrink-0">SEQ</span>
              <span className="text-neutral-700 text-xs">&gt;</span>
              {!error && state.pageSequence.length > 0 && (
                <span className="text-[11px] text-neutral-600">{state.pageSequence.length} referencias</span>
              )}
              {error && (
                <span className="text-[11px] text-red-400">⚠ {error}</span>
              )}
            </div>
            <div className="flex">
              <span className="text-neutral-700 text-xs px-2 flex items-center border border-r-0 border-neutral-800 bg-black shrink-0">
                &gt;_
              </span>
              <input
                type="text"
                value={inputText}
                onChange={e => handleSequenceChange(e.target.value)}
                placeholder="1, 2, 3, 4, 1, 2, 5..."
                className={`
                  flex-1 bg-black text-green-300 text-xs font-mono placeholder-neutral-800
                  border px-3 py-2 outline-none transition-colors
                  ${error
                    ? 'border-red-500/60 focus:border-red-400'
                    : 'border-neutral-800 focus:border-green-500/50'}
                `}
              />
            </div>
          </div>

          {/* Número de marcos */}
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-neutral-500 text-[11px] uppercase tracking-widest">FRAMES</span>
              <span className="text-neutral-700 text-xs">&gt;</span>
            </div>
            <div className="flex">
              <button
                onClick={() => state.frameCount > 1 && setFrameCount(state.frameCount - 1)}
                disabled={state.frameCount <= 1}
                className="
                  w-8 h-[34px] border border-r-0 border-neutral-800 bg-black text-neutral-500
                  hover:bg-neutral-900 hover:text-green-400 transition-colors font-bold
                  disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer
                  flex items-center justify-center text-sm
                "
              >
                −
              </button>
              <input
                type="number"
                min={1} max={20}
                value={state.frameCount}
                onChange={e => {
                  const v = parseInt(e.target.value, 10);
                  if (!isNaN(v) && v >= 1 && v <= 20) setFrameCount(v);
                }}
                className="
                  w-12 h-[34px] bg-black border border-neutral-800 text-green-300 font-bold
                  text-sm text-center outline-none focus:border-green-500/50
                "
              />
              <button
                onClick={() => state.frameCount < 20 && setFrameCount(state.frameCount + 1)}
                disabled={state.frameCount >= 20}
                className="
                  w-8 h-[34px] border border-l-0 border-neutral-800 bg-black text-neutral-500
                  hover:bg-neutral-900 hover:text-green-400 transition-colors font-bold
                  disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer
                  flex items-center justify-center text-sm
                "
              >
                +
              </button>
            </div>
          </div>

          {/* Botón ejecutar */}
          <button
            onClick={handleRun}
            disabled={!!error || state.pageSequence.length === 0}
            className="
              h-[34px] px-6 border font-bold text-xs tracking-wider cursor-pointer
              transition-all duration-150 flex items-center gap-2
              border-green-500 bg-green-500/10 text-green-300
              hover:bg-green-500/20 hover:text-green-100
              disabled:border-neutral-800 disabled:bg-transparent disabled:text-neutral-700 disabled:cursor-not-allowed
            "
          >
            <span>▶</span>
            <span>
              {state.isConfigured
                ? `RE-RUN ${selectedAlgo.label}`
                : `EJECUTAR ${selectedAlgo.label}`}
            </span>
          </button>

        </div>
      </div>
    </div>
  );
}
