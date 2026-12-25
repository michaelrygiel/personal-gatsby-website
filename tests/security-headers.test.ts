import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildSecurityHeaders,
  extractExternalScriptOrigins,
  extractInlineScriptHashes,
} from '@/lib/security-headers';

describe('Cloudflare Workers _headers security policy and robots.txt', () => {
  it('computes SHA-256 hashes for executable inline scripts while ignoring JSON-LD and external scripts', () => {
    const sampleHtml = [
      '<script src="/theme-init.js"></script>',
      '<script type="application/ld+json">{"@type":"Person"}</script>',
      '<script type="module">console.log("hi");</script>',
      '<script>(()=>{window.__a=1;})();</script>',
    ].join('\n');

    const hashes = extractInlineScriptHashes(sampleHtml);
    expect(hashes).toHaveLength(2);
    for (const h of hashes) {
      expect(h).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);
    }
  });

  it('extracts every external script origin from public/covid-map/index.html', () => {
    const covidHtml = readFileSync(resolve(process.cwd(), 'public/covid-map/index.html'), 'utf8');
    const origins = extractExternalScriptOrigins(covidHtml);
    expect(origins).toEqual(
      expect.arrayContaining([
        'https://cdnjs.cloudflare.com',
        'https://d3js.org',
        'https://ajax.googleapis.com',
      ]),
    );
  });

  it('generates strict global headers, scoped /covid-map/* CSP, immutable /_astro/* cache, and workers.dev noindex', () => {
    const covidHtml = readFileSync(resolve(process.cwd(), 'public/covid-map/index.html'), 'utf8');
    const headersText = buildSecurityHeaders(["'sha256-testHash123='"], covidHtml);

    // Extract global /* block
    const globalBlock = headersText.split('\n\n').find((b) => b.startsWith('/*\n'));
    expect(globalBlock).toBeDefined();
    expect(globalBlock).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    expect(globalBlock).toContain('X-Content-Type-Options: nosniff');
    expect(globalBlock).toContain('X-Frame-Options: DENY');
    expect(globalBlock).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(globalBlock).toContain('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    expect(globalBlock).toContain('Cross-Origin-Opener-Policy: same-origin-allow-popups');
    expect(globalBlock).toContain("object-src 'none'");
    expect(globalBlock).toContain("base-uri 'none'");
    expect(globalBlock).toContain("frame-ancestors 'none'");
    expect(globalBlock).toContain("script-src 'self' https://static.cloudflareinsights.com 'sha256-testHash123='");
    expect(globalBlock).toContain("connect-src 'self' https://cloudflareinsights.com");

    // Verify main-site script-src never uses unsafe-inline or unsafe-eval
    const cspLine = globalBlock!.split('\n').find((l) => l.includes('Content-Security-Policy:'))!;
    const scriptSrc = cspLine.match(/script-src[^;]+/)?.[0] ?? '';
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');

    // Scoped /covid-map/* CSP preserves all required external D3/jQuery hosts, D3 v5 eval, and Cloudflare Web Analytics
    const covidBlock = headersText.split('\n\n').find((b) => b.startsWith('/covid-map/*\n'));
    expect(covidBlock).toBeDefined();
    expect(covidBlock).toContain("'unsafe-eval'");
    expect(covidBlock).toContain('https://static.cloudflareinsights.com');
    expect(covidBlock).toContain("connect-src 'self' https://cloudflareinsights.com");
    for (const origin of extractExternalScriptOrigins(covidHtml)) {
      expect(covidBlock).toContain(origin);
    }

    // Immutable hashed Astro assets & workers.dev noindex
    expect(headersText).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
    expect(headersText).toContain('X-Robots-Tag: noindex');
  });

  it('ships public/robots.txt pointing to the generated sitemap index', () => {
    const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://michaelrygiel.com/sitemap-index.xml');
  });
});
