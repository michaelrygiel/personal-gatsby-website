import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { RotateCw } from 'lucide-react';
import { RLGDLE_ROLLS } from '@/data/site';
import { pickNextRollIndex } from '@/lib/widgets';
import { cn } from '@/lib/cn';

export function RlgdlePreview() {
  const [rollIdx, setRollIdx] = useState(0);
  const [rollCount, setRollCount] = useState(0);

  const roll = RLGDLE_ROLLS[rollIdx];

  const handleRoll = () => {
    setRollIdx((prev) => pickNextRollIndex(prev, RLGDLE_ROLLS.length, Math.random()));
    setRollCount((prev) => prev + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="preview-stage flex min-h-[188px] flex-col justify-between gap-3 rounded-[14px] border border-[var(--stage-light-border)] bg-[var(--stage-light-bg)] p-3 sm:min-h-[212px] sm:p-3.5"
        role="group"
        aria-label="Interactive RLGdle 7-letter daily roll"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
            7-Letter Daily Roll
          </span>
          <button
            type="button"
            onClick={handleRoll}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[9px] bg-[var(--accent)] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.97]"
          >
            <span>Roll</span>
            <motion.span
              aria-hidden="true"
              className="inline-flex"
              animate={{ rotate: rollCount * 360 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <RotateCw className="h-3.5 w-3.5" />
            </motion.span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleRoll}
          aria-label={`Rolled letters ${roll.letters.join(' ')}. Activate to roll 7 new letters.`}
          className="my-1 grid w-full cursor-pointer grid-cols-7 gap-1.5 rounded-[10px] p-0.5 text-left"
        >
          {roll.letters.map((letter, i) => {
            const isMatch = i >= roll.match[0] && i <= roll.match[1];
            return (
              <motion.span
                key={`${rollCount}-${i}`}
                initial={rollCount > 0 ? { y: 5, scale: 0.9, opacity: 0.45 } : false}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{
                  delay: rollCount > 0 ? i * 0.03 : 0,
                  type: 'spring',
                  stiffness: 420,
                  damping: 26,
                }}
                className={cn(
                  'flex aspect-[1/1.08] select-none items-center justify-center rounded-[9px] border font-mono text-[14.5px] font-bold sm:text-base',
                  isMatch
                    ? 'border-[var(--accent-hover)] bg-[var(--accent)] text-white shadow-[0_3px_0_#1E40AF]'
                    : 'border-[var(--tile-border)] bg-[var(--tile-bg)] text-[var(--ink)] shadow-[0_3px_0_var(--tile-lip)]',
                )}
              >
                {letter}
              </motion.span>
            );
          })}
        </button>

        <div
          className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2"
          aria-live="polite"
        >
          <span className="font-mono text-[12.5px] font-bold tracking-[0.04em] text-[var(--ink)]">
            {roll.word} · {roll.pts} pts
          </span>
          <span className="whitespace-nowrap rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent-ink)]">
            {roll.badge}
          </span>
        </div>
      </div>
    </MotionConfig>
  );
}

export default RlgdlePreview;
