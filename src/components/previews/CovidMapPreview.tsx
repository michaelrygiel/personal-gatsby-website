import { useState, type KeyboardEvent } from 'react';
import { COVID_STATES, COVID_WAVES, type WaveKey } from '@/data/site';
import { getMapReadout } from '@/lib/widgets';
import { cn } from '@/lib/cn';

const CELL_X = 29;
const CELL_Y = 29;
const TILE_W = 24;
const TILE_H = 23;
const PAD_X = 6;
const PAD_Y = 4;

const LEGEND_LEVELS = [0, 1, 2, 3, 4] as const;

export function CovidMapPreview() {
  const [activeWave, setActiveWave] = useState<WaveKey>('nov');
  const [selectedState, setSelectedState] = useState('MI');

  const readout = getMapReadout(selectedState, activeWave);

  const handleWaveChange = (waveKey: WaveKey) => {
    setActiveWave(waveKey);
    const meta = COVID_WAVES.find((w) => w.key === waveKey);
    if (meta) {
      setSelectedState(meta.defaultState);
    }
  };

  const handleTileKeyDown = (code: string, e: KeyboardEvent<SVGRectElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setSelectedState(code);
    } else if (e.key === ' ') {
      e.preventDefault();
    }
  };

  const handleTileKeyUp = (code: string, e: KeyboardEvent<SVGRectElement>) => {
    if (e.key === ' ') {
      setSelectedState(code);
    }
  };

  return (
    <div
      className="preview-stage flex min-h-[188px] flex-col justify-between gap-2 rounded-[14px] border border-[var(--stage-light-border)] bg-[var(--stage-light-bg)] p-3 sm:min-h-[212px]"
      role="group"
      aria-label="Interactive US COVID-19 stylized choropleth map"
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-xs font-semibold text-[var(--ink-secondary)]">
          US Choropleth
        </span>
        <div
          className="inline-flex gap-0.5 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-0.5"
          role="group"
          aria-label="Select 2020 wave"
        >
          {COVID_WAVES.map((wave) => (
            <button
              key={wave.key}
              type="button"
              aria-pressed={activeWave === wave.key}
              onClick={() => handleWaveChange(wave.key)}
              className={cn(
                'min-h-[26px] cursor-pointer rounded-[6px] px-2 text-xs font-semibold transition-colors',
                activeWave === wave.key
                  ? 'bg-[var(--accent-solid)] text-white'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]',
              )}
            >
              {wave.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex w-full items-center justify-center py-0.5">
        <svg
          className="block h-auto w-full max-w-[308px] overflow-visible"
          viewBox="0 0 330 240"
          role="group"
          aria-label="United States 50-state and DC stylized choropleth grid"
        >
          {COVID_STATES.map((st) => {
            const level = st.levels[activeWave];
            const isSelected = st.code === selectedState;
            const tileReadout = getMapReadout(st.code, activeWave);

            return (
              <rect
                key={st.code}
                x={PAD_X + st.col * CELL_X}
                y={PAD_Y + st.row * CELL_Y}
                width={TILE_W}
                height={TILE_H}
                rx={5}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={tileReadout.text}
                style={{ fill: `var(--map-${level})` }}
                className={cn(
                  'us-tile cursor-pointer transition-[fill,stroke] duration-200',
                  isSelected && 'is-selected',
                )}
                onClick={() => setSelectedState(st.code)}
                onMouseEnter={() => setSelectedState(st.code)}
                onKeyDown={(e) => handleTileKeyDown(st.code, e)}
                onKeyUp={(e) => handleTileKeyUp(st.code, e)}
              />
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
        <span
          className="whitespace-nowrap font-mono text-xs font-semibold text-[var(--ink)]"
          aria-live="polite"
        >
          {readout.text}
        </span>
        <div className="inline-flex items-center gap-0.5" aria-hidden="true">
          {LEGEND_LEVELS.map((lvl) => (
            <span
              key={lvl}
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ background: `var(--map-${lvl})` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CovidMapPreview;
