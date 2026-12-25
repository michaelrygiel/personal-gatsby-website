import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function runThemeInit(storageImpl: { getItem: (k: string) => string | null }) {
  const scriptPath = resolve(process.cwd(), 'public/theme-init.js');
  const source = readFileSync(scriptPath, 'utf8');

  const attrs = new Map<string, string>();
  const metaTag = { content: 'light' };

  const context = {
    localStorage: storageImpl,
    document: {
      documentElement: {
        setAttribute(name: string, value: string) {
          attrs.set(name, value);
        },
        getAttribute(name: string) {
          return attrs.get(name) ?? null;
        },
      },
      querySelector(sel: string) {
        if (sel === 'meta[name="color-scheme"]') return metaTag;
        return null;
      },
    },
  };

  vm.runInNewContext(source, context);
  return { theme: attrs.get('data-theme'), colorSchemeMeta: metaTag.content };
}

describe('public/theme-init.js zero-flash bootstrap', () => {
  it('applies dark theme and color-scheme meta when stored as dark', () => {
    const out = runThemeInit({ getItem: () => 'dark' });
    expect(out.theme).toBe('dark');
    expect(out.colorSchemeMeta).toBe('dark');
  });

  it('defaults to light when storage is empty or holds an unexpected value', () => {
    expect(runThemeInit({ getItem: () => null })).toEqual({
      theme: 'light',
      colorSchemeMeta: 'light',
    });
    expect(runThemeInit({ getItem: () => 'sepia' })).toEqual({
      theme: 'light',
      colorSchemeMeta: 'light',
    });
  });

  it('falls back gracefully to light without throwing if localStorage throws', () => {
    const out = runThemeInit({
      getItem() {
        throw new Error('SecurityError');
      },
    });
    expect(out.theme).toBe('light');
    expect(out.colorSchemeMeta).toBe('light');
  });
});
