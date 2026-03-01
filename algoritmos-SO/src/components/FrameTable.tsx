import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSimulator, useSimulatorActions } from '../store/simulatorStore';

const ALGO_ACCENT_BG: Record<string, string> = {
  FIFO:  'bg-blue-500',
  LRU:   'bg-violet-500',
  NRU:   'bg-amber-500',
  OPT:   'bg-emerald-500',
  CLOCK: 'bg-orange-500',
  LFU:   'bg-pink-500',
  MFU:   'bg-teal-500',
};
const ALGO_BORDER: Record<string, string> = {
  FIFO:  'border-blue-500',
  LRU:   'border-violet-500',
  NRU:   'border-amber-500',
  OPT:   'border-emerald-500',
  CLOCK: 'border-orange-500',
  LFU:   'border-pink-500',
  MFU:   'border-teal-500',
};
const ALGO_TEXT: Record<string, string> = {
  FIFO:  'text-blue-400',
  LRU:   'text-violet-400',
  NRU:   'text-amber-400',
  OPT:   'text-emerald-400',
  CLOCK: 'text-orange-400',
  LFU:   'text-pink-400',
  MFU:   'text-teal-400',
};
const ALGO_SUBTEXT: Record<string, string> = {
  FIFO:  'text-blue-400/70',
  LRU:   'text-violet-400/70',
  NRU:   'text-amber-400/70',
  OPT:   'text-emerald-400/70',
  CLOCK: 'text-orange-400/70',
  LFU:   'text-pink-400/70',
  MFU:   'text-teal-400/70',
};

export function FrameTable() {
  const { state } = useSimulator();
  const { goToStep, toggleDirty } = useSimulatorActions();
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeColRef = useRef<HTMLTableCellElement>(null);

  useEffect(() => {
    if (!activeColRef.current || !scrollRef.current) return;
    const container = scrollRef.current;
    const cell = activeColRef.current;
    const cellLeft = cell.offsetLeft;
    const cellWidth = cell.offsetWidth;
    const containerLeft = container.scrollLeft;
    const containerWidth = container.clientWidth;
    if (cellLeft < containerLeft + 100) {
      container.scrollTo({ left: cellLeft - 100, behavior: 'smooth' });
    } else if (cellLeft + cellWidth > containerLeft + containerWidth - 100) {
      container.scrollTo({ left: cellLeft + cellWidth - containerWidth + 100, behavior: 'smooth' });
    }
  }, [state.currentStep]);

  if (!state.isConfigured || state.snapshots.length === 0) {
    return (
      <div className="border border-neutral-800 bg-[#0d0d0d] flex flex-col
                      items-center justify-center min-h-44 gap-2 p-8">
        <p className="text-neutral-600 text-xs font-mono">
          <span className="text-neutral-700">&gt;</span> configura y ejecuta la simulación
        </p>
        <p className="text-neutral-800 text-[11px]">la tabla de marcos aparecerá aquí_</p>
      </div>
    );
  }

  const { snapshots, currentStep, algorithm, frameCount } = state;
  const currentSnap = snapshots[currentStep];
  const accentBg     = ALGO_ACCENT_BG[algorithm] ?? 'bg-green-500';
  const accentBorder = ALGO_BORDER[algorithm]    ?? 'border-green-500';
  const accentText   = ALGO_TEXT[algorithm]      ?? 'text-green-400';
  const accentSub    = ALGO_SUBTEXT[algorithm]   ?? 'text-green-400/70';

  return (
    <div className="border border-neutral-800 bg-[#0d0d0d] overflow-hidden">

      {/* ── Header ── */}
      <div className="px-4 py-2 border-b border-neutral-800 flex flex-wrap items-center gap-3">
        <span className="text-green-500 text-xs font-bold mr-auto">// TABLA DE MARCOS</span>

        {/* Badge paso actual */}
        <div className={`flex items-center gap-2 border ${accentBorder} bg-black px-3 py-1 text-[11px]`}>
          <span className="text-neutral-600">PASO</span>
          <span className="text-neutral-400">{currentStep + 1}/{snapshots.length}</span>
          <span className="text-neutral-700">|</span>
          <span className="text-white font-bold">PÁG.{currentSnap.page}</span>
          <span className="text-neutral-700">|</span>
          {currentSnap.isFault
            ? <span className="text-red-400 font-bold">FALLO</span>
            : <span className="text-cyan-400 font-bold">HIT</span>
          }
        </div>

        {/* Leyenda */}
        <div className="flex items-center gap-3 text-[11px] text-neutral-600">
          <span className="flex items-center gap-1"><span className="text-green-400">■</span> NEW</span>
          <span className="flex items-center gap-1"><span className="text-cyan-400">■</span> HIT</span>
          <span className="flex items-center gap-1"><span className="text-red-400">■</span> OUT</span>
        </div>
      </div>

      {/* ── Tabla scrolleable ── */}
      <div ref={scrollRef} className="overflow-x-auto">
        <div className="px-4 pt-3 pb-2">
          <table className="border-separate border-spacing-0">
            <thead>
              <tr>
                {/* Etiqueta fija izquierda */}
                <th className="sticky left-0 z-20 bg-[#0d0d0d] w-24 min-w-24 pr-4 pb-2 text-left align-bottom">
                  <span className="text-[10px] text-neutral-700 uppercase tracking-widest">
                    T →
                  </span>
                </th>

                {/* Columnas de tiempo */}
                {snapshots.map((snap, col) => {
                  const isCurrent = col === currentStep;
                  const isPast    = col < currentStep;

                  const nruMValue = algorithm === 'NRU'
                    ? (snap.frames.find(f => f.page === snap.page)?.bitM ?? false)
                    : false;
                  const hasOverride = col in state.dirtyOverrides;

                  return (
                    <th
                      key={col}
                      ref={isCurrent ? activeColRef : undefined}
                      onClick={() => goToStep(col)}
                      className={`pb-2 align-bottom text-center cursor-pointer select-none group
                        ${algorithm === 'NRU' ? 'w-16 min-w-16' : 'w-11 min-w-11'}`}
                    >
                      {/* Número del paso */}
                      <div className={`text-[10px] font-bold mb-1 transition-colors font-mono
                        ${isCurrent ? 'text-green-400' : isPast ? 'text-neutral-600' : 'text-neutral-800'}`}>
                        {col + 1}
                      </div>

                      {/* Celda de la página de referencia */}
                      <div className={`
                        mx-auto w-9 h-9 flex items-center justify-center
                        font-black text-sm border-2 transition-all duration-150
                        ${isCurrent
                          ? `${accentBg} border-transparent text-white`
                          : isPast
                            ? snap.isFault
                              ? 'bg-red-500/10 border-red-500/50 text-red-300'
                              : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                            : 'bg-black border-neutral-800 text-neutral-700 group-hover:border-neutral-700'}
                      `}>
                        {snap.page}
                      </div>

                      {/* Badge M clickeable — solo NRU */}
                      {algorithm === 'NRU' && (
                        <button
                          onClick={e => { e.stopPropagation(); toggleDirty(col); }}
                          title={`Clic para cambiar M=${nruMValue ? 1 : 0} en paso ${col + 1}`}
                          className={`
                            mt-1 mx-auto flex items-center justify-center
                            text-[9px] font-black font-mono px-1.5 py-0.5 border
                            cursor-pointer transition-colors duration-200
                            ${nruMValue
                              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/35'
                              : 'bg-neutral-900 border-neutral-700 text-neutral-600 hover:border-neutral-500'}
                            ${hasOverride ? 'ring-1 ring-white/20' : ''}
                          `}
                        >
                          M={nruMValue ? 1 : 0}
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {/* Separador */}
              <tr>
                <td colSpan={snapshots.length + 1} className="pt-0 pb-1">
                  <div className="h-px bg-neutral-800" />
                </td>
              </tr>

              {/* ── Filas de marcos ── */}
              {Array.from({ length: frameCount }, (_, frameIdx) => (
                <tr key={frameIdx}>
                  {/* Etiqueta del frame */}
                  <td className="sticky left-0 z-20 bg-[#0d0d0d] pr-4 py-0.5 align-middle">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono ${accentText} opacity-60`}>█</span>
                      <span className="text-[11px] text-neutral-600 font-mono whitespace-nowrap">
                        F{frameIdx}
                      </span>
                    </div>
                  </td>

                  {/* Celdas de datos */}
                  {snapshots.map((snap, col) => {
                    const frame = snap.frames[frameIdx];
                    const isCurrent = col === currentStep;
                    const isEmpty   = frame.page === null;

                    let cellBg     = 'bg-black border-neutral-800';
                    let valueColor = 'text-neutral-700';

                    if (!isEmpty) {
                      if (frame.isNew)           { cellBg = 'bg-green-500/10 border-green-500/60';  valueColor = 'text-green-300'; }
                      else if (frame.isHit)      { cellBg = 'bg-cyan-500/10 border-cyan-500/40';    valueColor = 'text-cyan-300'; }
                      else if (frame.isReplaced) { cellBg = 'bg-red-500/10 border-red-500/50';      valueColor = 'text-red-300'; }
                      else                       { cellBg = 'bg-[#111] border-neutral-800';         valueColor = 'text-neutral-300'; }
                    }

                    // Sub-info por algoritmo (non-NRU)
                    let subInfo: React.ReactNode = null;
                    if (!isEmpty && algorithm !== 'NRU') {
                      if (algorithm === 'CLOCK')
                        subInfo = <span className={`text-[9px] font-mono ${frame.clockBit ? accentSub : 'text-neutral-700'}`}>{frame.clockBit ? '●' : '○'}</span>;
                      else if (algorithm === 'LFU' || algorithm === 'MFU')
                        subInfo = <span className={`text-[9px] font-mono ${accentSub}`}>f{frame.frequency}</span>;
                      else if (algorithm === 'LRU')
                        subInfo = <span className={`text-[9px] font-mono ${accentSub}`}>t{frame.lastUsed}</span>;
                      else if (algorithm === 'FIFO')
                        subInfo = <span className={`text-[9px] font-mono ${accentSub}`}>#{frame.arrivalOrder}</span>;
                    }

                    // ── Celda NRU ──
                    if (algorithm === 'NRU') {
                      const nruClass = (!frame.bitR && !frame.bitM) ? 0
                        : (!frame.bitR && frame.bitM) ? 1
                        : (frame.bitR && !frame.bitM) ? 2 : 3;
                      const classColors = [
                        'text-emerald-400', 'text-yellow-400', 'text-orange-400', 'text-red-400',
                      ];
                      return (
                        <td
                          key={col}
                          onClick={() => goToStep(col)}
                          className={`py-0.5 px-0.5 cursor-pointer transition-colors duration-100
                            ${isCurrent ? 'bg-white/[0.02]' : 'hover:bg-white/[0.015]'}`}
                        >
                          <motion.div
                            key={`${frameIdx}-${col}-${frame.page}-${frame.bitR?1:0}-${frame.bitM?1:0}`}
                            initial={frame.isNew || frame.isReplaced ? { scale: 0.7, opacity: 0 } : false}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.15, ease: 'easeOut' }}
                            className={`
                              w-14 mx-auto border flex flex-col
                              items-center justify-center py-1.5 gap-0.5
                              transition-colors duration-300
                              ${cellBg}
                              ${isCurrent ? 'ring-1 ring-white/10' : ''}
                            `}
                          >
                            <span className={`font-black text-sm leading-none ${valueColor}`}>
                              {isEmpty ? '—' : frame.page}
                            </span>
                            {!isEmpty && (
                              <div className="flex gap-0.5">
                                <motion.span
                                  key={`R-${frameIdx}-${col}-${frame.bitR?1:0}`}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.2 }}
                                  className={`
                                    text-[9px] font-black font-mono px-1 py-0.5 border
                                    transition-colors duration-300
                                    ${frame.bitR
                                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                                      : 'bg-neutral-900 border-neutral-700 text-neutral-600'}
                                  `}
                                >
                                  R={frame.bitR ? 1 : 0}
                                </motion.span>
                                <motion.span
                                  key={`M-${frameIdx}-${col}-${frame.bitM?1:0}`}
                                  animate={{ opacity: 1 }}
                                  transition={{ duration: 0.2 }}
                                  className={`
                                    text-[9px] font-black font-mono px-1 py-0.5 border
                                    transition-colors duration-300
                                    ${frame.bitM
                                      ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                                      : 'bg-neutral-900 border-neutral-700 text-neutral-600'}
                                  `}
                                >
                                  M={frame.bitM ? 1 : 0}
                                </motion.span>
                              </div>
                            )}
                            {!isEmpty && (
                              <span className={`text-[9px] font-bold ${classColors[nruClass]}`}>
                                C{nruClass}
                              </span>
                            )}
                          </motion.div>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={col}
                        onClick={() => goToStep(col)}
                        className={`py-0.5 px-0.5 cursor-pointer transition-colors duration-100
                          ${isCurrent ? 'bg-white/[0.02]' : 'hover:bg-white/[0.015]'}`}
                      >
                        <motion.div
                          key={`${frameIdx}-${col}-${frame.page}`}
                          initial={frame.isNew || frame.isReplaced ? { scale: 0.7, opacity: 0 } : false}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className={`
                            w-9 h-9 mx-auto border flex flex-col
                            items-center justify-center gap-px
                            transition-colors duration-150
                            ${cellBg}
                            ${isCurrent ? 'ring-1 ring-white/10' : ''}
                          `}
                        >
                          <span className={`font-black text-sm leading-none ${valueColor}`}>
                            {isEmpty ? '—' : frame.page}
                          </span>
                          {subInfo}
                        </motion.div>
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* Separador */}
              <tr>
                <td colSpan={snapshots.length + 1} className="pt-2 pb-0.5">
                  <div className="h-px bg-neutral-800" />
                </td>
              </tr>

              {/* ── Fila de fallos ── */}
              <tr>
                <td className="sticky left-0 z-20 bg-[#0d0d0d] pr-4 py-1.5">
                  <span className="text-[10px] text-neutral-700 font-mono whitespace-nowrap uppercase tracking-widest">
                    FAULT
                  </span>
                </td>
                {snapshots.map((snap, col) => {
                  const isCurrent = col === currentStep;
                  return (
                    <td key={col}
                      onClick={() => goToStep(col)}
                      className={`py-1.5 px-0.5 text-center cursor-pointer
                        ${isCurrent ? 'bg-white/[0.02]' : 'hover:bg-white/[0.015]'}`}
                    >
                      {snap.isFault
                        ? <span className={`
                            block mx-auto w-3 h-3 bg-red-500
                            ${isCurrent ? 'ring-2 ring-red-400/50' : ''}
                          `} />
                        : <span className="block mx-auto w-3 h-3 border border-neutral-800" />
                      }
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Barra de progreso ── */}
      <div className="px-4 pb-4 pt-2">
        <div className="flex items-center justify-between text-[11px] text-neutral-600 mb-1.5">
          <span>
            FALLOS: <span className={`font-bold ${accentText}`}>{currentSnap.cumulativeFaults}</span>
          </span>
          <span>
            HITS: <span className="font-bold text-cyan-400">{currentSnap.cumulativeHits}</span>
          </span>
          <span>
            PASO <span className="font-bold text-neutral-400">{currentStep + 1}</span>/{snapshots.length}
          </span>
        </div>
        <div className="flex gap-px h-1 overflow-hidden">
          {snapshots.map((snap, i) => (
            <div
              key={i}
              onClick={() => goToStep(i)}
              className={`flex-1 cursor-pointer transition-colors ${
                i > currentStep
                  ? 'bg-neutral-800'
                  : snap.isFault
                    ? 'bg-red-500'
                    : 'bg-cyan-600'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-neutral-800 mt-0.5">
          <span>t=1</span>
          <span>t={snapshots.length}</span>
        </div>
      </div>
    </div>
  );
}
