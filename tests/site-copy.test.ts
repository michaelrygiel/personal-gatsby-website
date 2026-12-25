import { describe, expect, it } from 'vitest';
import {
  BUILDS,
  CORE_TOOLS,
  COVID_STATES,
  COVID_WAVES,
  DROUGHT_COUNTERS,
  EDUCATION,
  EXPERIENCE,
  RLGDLE_ROLLS,
  SEVERITY_LABELS,
  SITE,
  TRADE_DATA,
} from '@/data/site';

function collectVisibleStrings(): string[] {
  const strings: string[] = [
    SITE.name,
    SITE.role,
    SITE.company,
    SITE.location,
    SITE.title,
    SITE.description,
    SITE.bio,
    SITE.footerCopyright,
    SITE.footerDisclaimer,
    ...SITE.trustStrip,
    EDUCATION.school,
    EDUCATION.degree,
    EDUCATION.meta,
    ...CORE_TOOLS,
  ];

  for (const build of BUILDS) {
    strings.push(build.title, build.status, build.description, build.domainLabel, build.year, ...build.stack);
  }

  for (const item of EXPERIENCE) {
    strings.push(item.company, item.role, item.period, item.location, item.summary);
    if (item.links) {
      for (const link of item.links) {
        strings.push(link.label);
      }
    }
  }

  for (const counter of DROUGHT_COUNTERS) {
    strings.push(counter.tabLabel, counter.label, counter.since);
  }

  return strings;
}

describe('site content schema and copy hygiene (WP:AISIGNS + privacy)', () => {
  it('includes exactly the 4 verified public builds and zero CloudOps references', () => {
    expect(BUILDS.map((b) => b.id)).toEqual([
      'fantasy-co-captain',
      'how-long-has-it-been-since',
      'rlgdle',
      'covid-map',
    ]);

    const joined = collectVisibleStrings().join('\n');
    expect(joined).not.toMatch(/cloudops/i);
  });

  it('contains zero em-dashes in site prose copy', () => {
    const prose = [
      SITE.bio,
      SITE.description,
      ...BUILDS.map((b) => b.description),
      ...EXPERIENCE.map((e) => e.summary),
    ];

    for (const line of prose) {
      expect(line).not.toContain('—');
    }
  });

  it('contains zero WP:AISIGNS banned buzzwords, negative parallelisms, or confidential work terms', () => {
    const joined = collectVisibleStrings().join('\n');
    const bannedPatterns: RegExp[] = [
      /\bdelve\b/i,
      /\btapestry\b/i,
      /\btestament\b/i,
      /\bpivotal\b/i,
      /\btransformative\b/i,
      /\bcomprehensive\b/i,
      /\bvibrant\b/i,
      /\bfoster\b/i,
      /\bunderscore\b/i,
      /\blandscape\b/i,
      /\bcraft\b/i,
      /\bfrontier\b/i,
      /\bleverage\b/i,
      /\bstreamline\b/i,
      /\b0-to-1\b/i,
      /\bhigh-signal\b/i,
      /\bagentic workflows\b/i,
      /\btalk shop\b/i,
      /\bnot just\b.+\bbut\b/i,
      /\binternal ai\b/i,
    ];

    for (const pattern of bannedPatterns) {
      expect(joined).not.toMatch(pattern);
    }
  });

  it('contains zero confidential work metrics and never prints raw Gmail in visible text', () => {
    const joined = collectVisibleStrings().join('\n');
    expect(joined).not.toMatch(/15,000|SWEh|300\+|15\+ teams|50%/i);
    expect(joined).not.toContain('michael.rygiel1@gmail.com');
    expect(SITE.links.emailHref).toBe('mailto:michael.rygiel1@gmail.com');
  });

  it('preserves required personal disclaimer and verified bio wording', () => {
    expect(SITE.footerDisclaimer).toBe('Personal site. Projects and views are my own.');
    expect(SITE.bio).toBe(
      'Previously ChromeOS and FordLabs. I work on AI systems by day and build fun projects on the side.',
    );
  });

  it('defines the 4 verified drought counters and complete widget datasets', () => {
    expect(DROUGHT_COUNTERS.map((c) => c.id)).toEqual(['nfl', 'cfb', 'nhl', 'mlb']);
    expect(DROUGHT_COUNTERS.map((c) => new Date(c.epochMs).toISOString().slice(0, 10))).toEqual([
      '1969-01-12',
      '1940-01-01',
      '1967-05-02',
      '1948-10-11',
    ]);
    expect(TRADE_DATA.dynasty.addonLabel).toBe('2027 2nd Rd');
    expect(TRADE_DATA.redraft.addonLabel).toBe('J. Addison · WR');
    expect(RLGDLE_ROLLS.length).toBeGreaterThanOrEqual(12);
    expect(COVID_STATES).toHaveLength(51);
    expect(COVID_WAVES.map((w) => w.key)).toEqual(['apr', 'jul', 'nov']);
    expect(SEVERITY_LABELS).toEqual(['Low', 'Moderate', 'Elevated', 'High', 'Peak']);
  });
});
