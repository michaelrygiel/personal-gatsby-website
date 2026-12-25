import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  DroughtCounterPreview,
  startVisibilityAwareTicker,
  type VisibilityDocLike,
  type TimerWindowLike,
} from '@/components/previews/DroughtCounterPreview';

describe('DroughtCounterPreview SSR safety and timer lifecycle', () => {
  it('renders deterministic SSR markup without embedding live Date.now() ticks', () => {
    const spy = vi.spyOn(Date, 'now').mockReturnValueOnce(Date.UTC(2026, 0, 1, 0, 0, 0));
    const first = renderToStaticMarkup(createElement(DroughtCounterPreview));
    spy.mockReturnValueOnce(Date.UTC(2028, 5, 15, 12, 34, 56));
    const second = renderToStaticMarkup(createElement(DroughtCounterPreview));
    spy.mockRestore();

    expect(first).toBe(second);
    expect(first).toContain('Since the Jets won the Super Bowl');
    expect(first).toContain('Jan 12, 1969');
    expect(first).toContain('aria-pressed="true"');
  });

  it('pauses the 1Hz interval when document is hidden and cleans up on unmount', () => {
    const listeners = new Map<string, Set<() => void>>();
    const doc: VisibilityDocLike = {
      hidden: false,
      addEventListener(event, fn) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(fn);
      },
      removeEventListener(event, fn) {
        listeners.get(event)?.delete(fn);
      },
    };

    let activeInterval: (() => void) | null = null;
    let nextId = 1;
    let currentId: number | null = null;
    let clears = 0;

    const win: TimerWindowLike = {
      setInterval(fn) {
        activeInterval = fn;
        currentId = nextId++;
        return currentId;
      },
      clearInterval(id) {
        if (id === currentId) {
          activeInterval = null;
          currentId = null;
          clears++;
        }
      },
    };

    const onTick = vi.fn();
    const stop = startVisibilityAwareTicker(onTick, doc, win);

    // Immediate tick + active timer when visible
    expect(onTick).toHaveBeenCalledTimes(1);
    expect(activeInterval).not.toBeNull();

    activeInterval!();
    expect(onTick).toHaveBeenCalledTimes(2);

    // Tab goes hidden -> interval paused and cleared
    doc.hidden = true;
    listeners.get('visibilitychange')?.forEach((fn) => fn());
    expect(activeInterval).toBeNull();
    expect(clears).toBe(1);

    // Tab becomes visible again -> immediate tick + interval resumed
    doc.hidden = false;
    listeners.get('visibilitychange')?.forEach((fn) => fn());
    expect(onTick).toHaveBeenCalledTimes(3);
    expect(activeInterval).not.toBeNull();

    // Unmount cleanup -> clears interval and removes listener
    stop();
    expect(activeInterval).toBeNull();
    expect(clears).toBe(2);
    expect(listeners.get('visibilitychange')?.size ?? 0).toBe(0);
  });
});
