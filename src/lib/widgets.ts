import {
  COVID_STATES,
  COVID_WAVES,
  SEVERITY_LABELS,
  TRADE_DATA,
  type TradeFormat,
  type WaveKey,
} from '@/data/site';

export type TradeTone = 'fair' | 'warn' | 'blue';

export interface TradeResult {
  readonly totalA: number;
  readonly totalB: number;
  readonly deltaPct: number;
  readonly meterPct: number;
  readonly verdict: 'Fair Trade · Balanced' | 'Favors Side A' | 'Favors Side B';
  readonly tone: TradeTone;
  readonly a1Name: string;
  readonly b1Name: string;
  readonly addonLabel: string;
  readonly addonVal: number;
  readonly valA1: number;
  readonly valB1: number;
}

export interface ElapsedParts {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly daysFormatted: string;
  readonly clockFormatted: string;
}

export interface MapReadout {
  readonly stateCode: string;
  readonly waveLabel: string;
  readonly severity: string;
  readonly level: number;
  readonly text: string;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function computeTradeCheck(format: TradeFormat, includeAddon: boolean): TradeResult {
  const data = TRADE_DATA[format];
  const totalA = data.a1 + (includeAddon ? data.addonVal : 0);
  const totalB = data.b1;
  const sum = totalA + totalB;
  const rawPctA = sum > 0 ? (totalA / sum) * 100 : 50;
  const meterPct = Math.max(18, Math.min(82, rawPctA));
  const maxSide = Math.max(totalA, totalB);
  const deltaPct = maxSide > 0 ? (Math.abs(totalA - totalB) / maxSide) * 100 : 0;

  let verdict: TradeResult['verdict'];
  let tone: TradeTone;
  if (deltaPct <= 5.5) {
    verdict = 'Fair Trade · Balanced';
    tone = 'fair';
  } else if (totalB > totalA) {
    verdict = 'Favors Side B';
    tone = 'warn';
  } else {
    verdict = 'Favors Side A';
    tone = 'blue';
  }

  return {
    totalA,
    totalB,
    deltaPct,
    meterPct,
    verdict,
    tone,
    a1Name: data.a1Name,
    b1Name: data.b1Name,
    addonLabel: data.addonLabel,
    addonVal: data.addonVal,
    valA1: data.a1,
    valB1: data.b1,
  };
}

export function computeElapsedParts(epochMs: number, nowMs: number): ElapsedParts {
  const diff = Math.max(0, nowMs - epochMs);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);

  return {
    days,
    hours,
    minutes,
    seconds,
    daysFormatted: days.toLocaleString('en-US'),
    clockFormatted: `${pad2(hours)}h : ${pad2(minutes)}m : ${pad2(seconds)}s`,
  };
}

export function pickNextRollIndex(currentIndex: number, total: number, randomValue: number): number {
  if (total <= 1) return 0;
  const clamped = Math.max(0, Math.min(0.999999, randomValue));
  const offset = 1 + Math.floor(clamped * (total - 1));
  return (currentIndex + offset) % total;
}

export function getMapReadout(stateCode: string, waveKey: WaveKey): MapReadout {
  const wave = COVID_WAVES.find((w) => w.key === waveKey) ?? COVID_WAVES[2];
  const state = COVID_STATES.find((s) => s.code === stateCode) ?? COVID_STATES[0];
  const level = state.levels[wave.key];
  const severity = SEVERITY_LABELS[level] ?? 'Low';

  return {
    stateCode: state.code,
    waveLabel: wave.label,
    severity,
    level,
    text: `${state.code} · ${wave.label} · ${severity}`,
  };
}
