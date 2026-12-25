import { describe, expect, it } from 'vitest';
import {
  computeElapsedParts,
  computeTradeCheck,
  getMapReadout,
  pickNextRollIndex,
} from '@/lib/widgets';

describe('computeTradeCheck', () => {
  it('evaluates balanced dynasty trade with 2027 2nd Rd included', () => {
    const res = computeTradeCheck('dynasty', true);
    expect(res.totalA).toBe(8320);
    expect(res.totalB).toBe(8410);
    expect(res.deltaPct).toBeCloseTo(1.07, 1);
    expect(res.verdict).toBe('Fair Trade · Balanced');
    expect(res.tone).toBe('fair');
    expect(res.addonLabel).toBe('2027 2nd Rd');
    expect(res.meterPct).toBeGreaterThanOrEqual(18);
    expect(res.meterPct).toBeLessThanOrEqual(82);
  });

  it('favors Side B in dynasty when 2027 2nd Rd is removed', () => {
    const res = computeTradeCheck('dynasty', false);
    expect(res.totalA).toBe(6840);
    expect(res.totalB).toBe(8410);
    expect(res.verdict).toBe('Favors Side B');
    expect(res.tone).toBe('warn');
  });

  it('swaps add-on to J. Addison WR in redraft and favors Side A when included', () => {
    const res = computeTradeCheck('redraft', true);
    expect(res.totalA).toBe(9290);
    expect(res.totalB).toBe(8320);
    expect(res.verdict).toBe('Favors Side A');
    expect(res.tone).toBe('blue');
    expect(res.addonLabel).toBe('J. Addison · WR');
  });

  it('evaluates balanced redraft trade when J. Addison is toggled off', () => {
    const res = computeTradeCheck('redraft', false);
    expect(res.totalA).toBe(7950);
    expect(res.totalB).toBe(8320);
    expect(res.deltaPct).toBeLessThanOrEqual(5.5);
    expect(res.verdict).toBe('Fair Trade · Balanced');
    expect(res.tone).toBe('fair');
  });
});

describe('computeElapsedParts', () => {
  it('clamps negative elapsed durations cleanly to zero', () => {
    const epoch = Date.UTC(2026, 0, 1, 0, 0, 0);
    const res = computeElapsedParts(epoch, epoch - 5000);
    expect(res.days).toBe(0);
    expect(res.hours).toBe(0);
    expect(res.minutes).toBe(0);
    expect(res.seconds).toBe(0);
    expect(res.daysFormatted).toBe('0');
    expect(res.clockFormatted).toBe('00h : 00m : 00s');
  });

  it('formats comma-grouped days and zero-padded HHh : MMm : SSs clock', () => {
    const epoch = Date.UTC(1969, 0, 12, 23, 30, 0);
    const now = Date.UTC(2026, 11, 25, 0, 35, 9);
    const res = computeElapsedParts(epoch, now);
    expect(res.days).toBe(21165);
    expect(res.daysFormatted).toBe('21,165');
    expect(res.clockFormatted).toBe('01h : 05m : 09s');
  });
});

describe('pickNextRollIndex', () => {
  it('never repeats the current roll index for any random value in [0, 1)', () => {
    const samples = [0, 0.01, 0.25, 0.5, 0.75, 0.999999];
    for (let current = 0; current < 12; current++) {
      for (const r of samples) {
        const next = pickNextRollIndex(current, 12, r);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(12);
        expect(next).not.toBe(current);
      }
    }
  });
});

describe('getMapReadout', () => {
  it('returns qualitative intensity tier without fabricated case counts', () => {
    const miNov = getMapReadout('MI', 'nov');
    expect(miNov.stateCode).toBe('MI');
    expect(miNov.waveLabel).toBe("Nov '20");
    expect(miNov.severity).toBe('Peak');
    expect(miNov.level).toBe(4);
    expect(miNov.text).toBe("MI · Nov '20 · Peak");

    const nyApr = getMapReadout('NY', 'apr');
    expect(nyApr.text).toBe("NY · Apr '20 · Peak");

    const hiNov = getMapReadout('HI', 'nov');
    expect(hiNov.text).toBe("HI · Nov '20 · Low");
  });
});
