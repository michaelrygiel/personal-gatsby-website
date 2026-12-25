import { createHash } from 'node:crypto';

const SCRIPT_TAG_RE = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
const SRC_ATTR_RE = /\bsrc\s*=\s*["']([^"']+)["']/i;
const TYPE_ATTR_RE = /\btype\s*=\s*["']([^"']+)["']/i;

const NON_EXECUTABLE_SCRIPT_TYPES = new Set([
  'application/ld+json',
  'application/json',
  'importmap',
  'speculationrules',
  'text/plain',
]);

export function extractInlineScriptHashes(html: string): string[] {
  const hashes = new Set<string>();
  for (const match of html.matchAll(SCRIPT_TAG_RE)) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    if (!body) continue;
    if (SRC_ATTR_RE.test(attrs)) continue;

    const typeMatch = attrs.match(TYPE_ATTR_RE);
    const scriptType = typeMatch?.[1]?.trim().toLowerCase();
    if (scriptType && NON_EXECUTABLE_SCRIPT_TYPES.has(scriptType)) {
      continue;
    }

    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }
  return [...hashes].sort();
}

export function extractExternalScriptOrigins(html: string): string[] {
  const origins = new Set<string>();
  for (const match of html.matchAll(SCRIPT_TAG_RE)) {
    const attrs = match[1] ?? '';
    const srcMatch = attrs.match(SRC_ATTR_RE);
    const src = srcMatch?.[1]?.trim();
    if (!src || !/^https?:\/\//i.test(src)) continue;
    try {
      origins.add(new URL(src).origin);
    } catch {
      // Ignore malformed script URLs.
    }
  }
  return [...origins].sort();
}

export function buildSecurityHeaders(
  inlineScriptHashes: readonly string[],
  covidMapHtml: string,
): string {
  const uniqueHashes = [...new Set(inlineScriptHashes)].sort();
  const mainScriptSrc = ["'self'", 'https://static.cloudflareinsights.com', ...uniqueHashes].join(' ');
  const mainCsp = [
    "default-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${mainScriptSrc}`,
    "connect-src 'self' https://cloudflareinsights.com",
    'upgrade-insecure-requests',
  ].join('; ');

  const covidOrigins = extractExternalScriptOrigins(covidMapHtml);
  const covidScriptSrc = [
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    'https://static.cloudflareinsights.com',
    ...covidOrigins,
  ].join(' ');
  const covidCsp = [
    "default-src 'self'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${covidScriptSrc}`,
    "connect-src 'self' https://cloudflareinsights.com",
    'upgrade-insecure-requests',
  ].join('; ');

  return [
    '/*',
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    '  Cross-Origin-Opener-Policy: same-origin-allow-popups',
    '  Cross-Origin-Resource-Policy: same-origin',
    `  Content-Security-Policy: ${mainCsp}`,
    '',
    '/og-card.png',
    '  ! Cross-Origin-Resource-Policy',
    '  Cross-Origin-Resource-Policy: cross-origin',
    '',
    '/covid-map/*',
    '  ! Content-Security-Policy',
    `  Content-Security-Policy: ${covidCsp}`,
    '',
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    'https://:worker.:subdomain.workers.dev/*',
    '  X-Robots-Tag: noindex',
    '',
    'https://:version.:subdomain.workers.dev/*',
    '  X-Robots-Tag: noindex',
    '',
  ].join('\n');
}
