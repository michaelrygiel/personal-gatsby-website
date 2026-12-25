import { createElement } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TradeCheckPreview } from '@/components/previews/TradeCheckPreview';
import { CovidMapPreview } from '@/components/previews/CovidMapPreview';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Whole-branch review Important fixes', () => {
  it('Fix #1: drives TopBar moon/sun visibility cleanly via data-theme CSS without conflicting inline-flex + hidden classes', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/global.css'), 'utf8');
    const topbar = readFileSync(resolve(process.cwd(), 'src/components/TopBar.astro'), 'utf8');

    expect(css).toContain('html[data-theme="dark"] .theme-icon-moon');
    expect(css).toContain('html[data-theme="light"] .theme-icon-sun');
    expect(topbar).toContain('theme-icon-moon');
    expect(topbar).toContain('theme-icon-sun');
    expect(topbar).not.toContain("moonIcon.classList.toggle('hidden'");
  });

  it('Fix #2: keeps >= 4.5:1 WCAG AA contrast for white text on solid accent buttons in both Light and Dark themes', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/global.css'), 'utf8');
    const solidMatches = [...css.matchAll(/--accent-solid:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1]);
    const hoverMatches = [...css.matchAll(/--accent-solid-hover:\s*(#[0-9A-Fa-f]{6})/g)].map((m) => m[1]);

    expect(solidMatches.length).toBeGreaterThanOrEqual(1);
    expect(hoverMatches.length).toBeGreaterThanOrEqual(1);

    for (const hex of [...solidMatches, ...hoverMatches]) {
      expect(contrastRatio('#FFFFFF', hex)).toBeGreaterThanOrEqual(4.5);
    }

    const filesUsingWhiteOnAccent = [
      'src/styles/global.css',
      'src/components/HeroCard.astro',
      'src/components/previews/RlgdlePreview.tsx',
      'src/components/previews/CovidMapPreview.tsx',
      'src/pages/404.astro',
    ];

    for (const rel of filesUsingWhiteOnAccent) {
      const content = readFileSync(resolve(process.cwd(), rel), 'utf8');
      expect(content).toContain('--accent-solid');
      expect(content).not.toContain('bg-[var(--accent)]');
      expect(content).not.toContain('hover:bg-[var(--accent-hover)]');
    }
  });

  it('Fix #3: gives TradeCheckPreview grid columns min-w-0 and collapses position suffix on narrow mobile widths', () => {
    const html = renderToStaticMarkup(createElement(TradeCheckPreview));
    expect(html).toContain('min-w-0');
    expect(html).toContain('hidden min-[420px]:inline');
  });

  it('Fix #4: ensures CovidMapPreview SVG state tile spacing meets WCAG 2.2 AA >= 24px vertically and horizontally', () => {
    const html = renderToStaticMarkup(createElement(CovidMapPreview));
    const vbMatch = html.match(/viewBox="0 0 (\d+) (\d+)"/);
    expect(vbMatch).not.toBeNull();
    const vbWidth = Number(vbMatch![1]);

    // Extract distinct sorted row y-coordinates and col x-coordinates from rendered rects
    const xs = [...new Set([...html.matchAll(/\bx="(\d+)"/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
    const ys = [...new Set([...html.matchAll(/\by="(\d+)"/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);

    const minDx = Math.min(...xs.slice(1).map((x, i) => x - xs[i]));
    const minDy = Math.min(...ys.slice(1).map((y, i) => y - ys[i]));

    // Read actual max-w-[NNNpx] from rendered SVG container so the test tests the real rendered size
    const maxWMatch = html.match(/max-w-\[(\d+)px\]/);
    expect(maxWMatch).not.toBeNull();
    const renderedWidthAt360 = Math.min(296, Number(maxWMatch![1]));
    const scale = renderedWidthAt360 / vbWidth;
    expect(minDx * scale).toBeGreaterThanOrEqual(24);
    expect(minDy * scale).toBeGreaterThanOrEqual(24);
  });
});
