import { useEffect, useState } from 'react';
import { DROUGHT_COUNTERS, type DroughtCounterId } from '@/data/site';
import { computeElapsedParts } from '@/lib/widgets';
import { cn } from '@/lib/cn';

export interface VisibilityDocLike {
  hidden: boolean;
  addEventListener: (event: string, listener: () => void) => void;
  removeEventListener: (event: string, listener: () => void) => void;
}

export interface TimerWindowLike {
  setInterval: (fn: () => void, ms: number) => number;
  clearInterval: (id: number) => void;
}

export function startVisibilityAwareTicker(
  onTick: () => void,
  doc: VisibilityDocLike,
  win: TimerWindowLike,
  intervalMs = 1000,
): () => void {
  let timerId: number | null = null;

  const stop = () => {
    if (timerId !== null) {
      win.clearInterval(timerId);
      timerId = null;
    }
  };

  const start = () => {
    stop();
    onTick();
    if (!doc.hidden) {
      timerId = win.setInterval(onTick, intervalMs);
    }
  };

  const handleVisibilityChange = () => {
    if (doc.hidden) {
      stop();
    } else {
      start();
    }
  };

  start();
  doc.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    stop();
    doc.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}

export function DroughtCounterPreview() {
  const [activeId, setActiveId] = useState<DroughtCounterId>('nfl');
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    return startVisibilityAwareTicker(
      () => setNowMs(Date.now()),
      document,
      window,
      1000,
    );
  }, []);

  const active =
    DROUGHT_COUNTERS.find((item) => item.id === activeId) ?? DROUGHT_COUNTERS[0];
  const elapsed = nowMs !== null ? computeElapsedParts(active.epochMs, nowMs) : null;

  return (
    <div
      className="preview-stage stage-hlhibs flex min-h-[188px] flex-col justify-between gap-2.5 rounded-[14px] border border-[#232734] p-3 text-[#F9FAFB] sm:min-h-[212px] sm:p-3.5"
      role="group"
      aria-label="Interactive live sports drought counter"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <span
            className="h-[7px] w-[7px] rounded-full bg-green-500 shadow-[0_0_0_3px_rgba(34,197,94,0.22)]"
            aria-hidden="true"
          />
          <span>Live Counter</span>
        </span>

        <div className="inline-flex gap-1" role="group" aria-label="Select sports drought counter">
          {DROUGHT_COUNTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === active.id}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'min-h-[28px] cursor-pointer rounded-[7px] border px-2 text-xs font-semibold transition-colors',
                item.id === active.id
                  ? 'border-[#3B82F6] bg-[#2563EB] text-white'
                  : 'border-white/10 bg-white/[0.05] text-slate-300 hover:text-white',
              )}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 rounded-[12px] border border-white/[0.08] bg-white/[0.035] px-3 py-3 text-center">
        <div className="text-[12.5px] font-medium text-slate-200">{active.label}</div>
        <div className="flex items-baseline justify-center gap-2">
          <span className="font-mono text-[28px] font-bold leading-none tracking-[-0.04em] text-white tabular-nums sm:text-[32px]">
            {elapsed ? elapsed.daysFormatted : '—'}
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-blue-300">
            days
          </span>
        </div>
        <div className="font-mono text-[12.5px] tabular-nums text-slate-300">
          {elapsed ? elapsed.clockFormatted : '--h : --m : --s'}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
        <span>{active.since}</span>
        <span>636+ rivalry &amp; title counters</span>
      </div>
    </div>
  );
}

export default DroughtCounterPreview;
