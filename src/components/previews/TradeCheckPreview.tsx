import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import type { TradeFormat } from '@/data/site';
import { computeTradeCheck } from '@/lib/widgets';
import { cn } from '@/lib/cn';

const VERDICT_STYLES = {
  fair: 'bg-emerald-500/20 text-emerald-300',
  warn: 'bg-amber-500/20 text-amber-300',
  blue: 'bg-blue-500/25 text-blue-300',
} as const;

function splitPos(label: string): { main: string; suffix: string | null } {
  const idx = label.indexOf(' · ');
  if (idx === -1) return { main: label, suffix: null };
  return { main: label.slice(0, idx), suffix: label.slice(idx) };
}

export function TradeCheckPreview() {
  const [format, setFormat] = useState<TradeFormat>('dynasty');
  const [includeAddon, setIncludeAddon] = useState(true);

  const result = computeTradeCheck(format, includeAddon);
  const a1 = splitPos(result.a1Name);
  const b1 = splitPos(result.b1Name);
  const addon = splitPos(result.addonLabel);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="preview-stage stage-fcc flex min-h-[188px] flex-col justify-between gap-2.5 rounded-[14px] border border-[#202532] p-3 text-[#F3F4F6] sm:min-h-[212px] sm:p-3.5"
        role="group"
        aria-label="Interactive Fantasy Co-Captain trade check"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-slate-200">
            <span
              className="h-[7px] w-[7px] rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
              aria-hidden="true"
            />
            <span>Trade Check</span>
          </div>

          <div
            className="inline-flex gap-0.5 rounded-[9px] border border-white/10 bg-white/[0.06] p-0.5"
            role="group"
            aria-label="League scoring format"
          >
            {(['dynasty', 'redraft'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={format === mode}
                onClick={() => setFormat(mode)}
                className={cn(
                  'min-h-[28px] cursor-pointer rounded-[7px] px-2.5 text-xs font-semibold transition-colors',
                  format === mode
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:text-white',
                )}
              >
                {mode === 'dynasty' ? 'Dynasty' : 'Redraft'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <div className="flex min-w-0 flex-col gap-1.5 rounded-[10px] border border-white/[0.08] bg-white/[0.04] p-2 sm:p-2.5">
            <div className="flex items-center justify-between text-[11.5px] text-slate-300 sm:text-xs">
              <span>Side A</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {result.totalA.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-200 sm:text-xs">
              <span className="whitespace-nowrap font-medium">
                {a1.main}
                {a1.suffix && <span className="hidden min-[420px]:inline">{a1.suffix}</span>}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-blue-300 sm:text-xs">
                {result.valA1.toLocaleString('en-US')}
              </span>
            </div>

            <button
              type="button"
              aria-pressed={includeAddon}
              onClick={() => setIncludeAddon((prev) => !prev)}
              className={cn(
                'flex min-h-[30px] w-full cursor-pointer items-center justify-between gap-0.5 rounded-[7px] border border-dashed px-1.5 py-1 text-[10px] font-medium transition-colors min-[385px]:text-[11px] sm:gap-1 sm:px-2 sm:text-xs',
                includeAddon
                  ? 'border-blue-400/50 bg-blue-600/20 text-blue-100 hover:bg-blue-600/30'
                  : 'border-white/20 bg-white/[0.03] text-slate-300 hover:border-white/35',
              )}
            >
              <span className="inline-flex items-center gap-0.5 whitespace-nowrap sm:gap-1">
                {includeAddon ? (
                  <Check className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                ) : (
                  <Plus className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" aria-hidden="true" />
                )}
                <span>
                  {addon.main}
                  {addon.suffix && <span className="hidden min-[420px]:inline">{addon.suffix}</span>}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[9.5px] tabular-nums min-[385px]:text-[10.5px] sm:text-[11px]">
                +{result.addonVal.toLocaleString('en-US')}
              </span>
            </button>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 rounded-[10px] border border-white/[0.08] bg-white/[0.04] p-2 sm:p-2.5">
            <div className="flex items-center justify-between text-[11.5px] text-slate-300 sm:text-xs">
              <span>Side B</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {result.totalB.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex items-center justify-between gap-1 text-[11px] text-slate-200 sm:text-xs">
              <span className="whitespace-nowrap font-medium">
                {b1.main}
                {b1.suffix && <span className="hidden min-[420px]:inline">{b1.suffix}</span>}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-blue-300 sm:text-xs">
                {result.valB1.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex min-h-[30px] items-center justify-between gap-1 text-[11px] text-slate-300/80 sm:text-xs">
              <span className="whitespace-nowrap">Read-only</span>
              <span className="shrink-0 font-mono text-[11px] text-blue-300/80 sm:text-xs">
                Sleeper
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
                VERDICT_STYLES[result.tone],
              )}
              aria-live="polite"
            >
              {result.verdict}
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-300">
              Diff {result.deltaPct.toFixed(1)}%
            </span>
          </div>

          <div
            className="flex h-[7px] overflow-hidden rounded-full bg-white/10"
            aria-hidden="true"
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#10B981]"
              initial={false}
              animate={{ width: `${result.meterPct.toFixed(1)}%` }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            />
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default TradeCheckPreview;
