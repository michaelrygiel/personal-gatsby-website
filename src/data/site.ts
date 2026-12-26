/**
 * Single source of truth for michaelrygiel.com content and preview data.
 *
 * Updating guide: see AGENTS.md and docs/templates/ for step-by-step templates.
 * Guardrails (enforced by tests/site-copy.test.ts):
 * - Public work details only (no internal metrics, no "internal AI" phrasing).
 * - Never put the raw email address in visible prose (keep it in links.emailHref).
 * - Plain human tone (no em-dashes in prose, no WP:AISIGNS buzzwords).
 */

export interface SiteConfig {
  readonly name: string;
  readonly role: string;
  readonly company: string;
  readonly location: string;
  readonly siteUrl: string;
  readonly title: string;
  readonly description: string;
  readonly bio: string;
  readonly trustStrip: readonly string[];
  readonly links: {
    readonly linkedin: string;
    readonly github: string;
    readonly emailHref: string;
  };
  readonly footerCopyright: string;
  readonly footerDisclaimer: string;
}

export type BuildId =
  | 'fantasy-co-captain'
  | 'how-long-has-it-been-since'
  | 'rlgdle'
  | 'covid-map';

export interface BuildItem {
  readonly id: BuildId;
  readonly title: string;
  readonly status: 'Live' | 'Live Archive';
  readonly statusTone: 'live' | 'archive';
  readonly description: string;
  readonly stack: readonly string[];
  readonly href: string;
  readonly domainLabel: string;
  readonly year: string;
  readonly external: boolean;
}

export interface ExperienceLink {
  readonly label: string;
  readonly href: string;
}

export interface ExperienceItem {
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly location: string;
  readonly summary: string;
  readonly current?: boolean;
  readonly links?: readonly ExperienceLink[];
}

export interface EducationItem {
  readonly school: string;
  readonly degree: string;
  readonly meta: string;
  readonly location: string;
  readonly graduationYear: string;
}

export type TradeFormat = 'dynasty' | 'redraft';

export interface TradeFormatData {
  readonly a1Name: string;
  readonly a1: number;
  readonly addonLabel: string;
  readonly addonVal: number;
  readonly b1Name: string;
  readonly b1: number;
}

export type DroughtCounterId = 'nfl' | 'cfb' | 'nhl' | 'mlb';

export interface DroughtCounterItem {
  readonly id: DroughtCounterId;
  readonly tabLabel: string;
  readonly label: string;
  readonly since: string;
  readonly epochMs: number;
}

export interface RlgRoll {
  readonly letters: readonly [string, string, string, string, string, string, string];
  readonly match: readonly [number, number];
  readonly word: string;
  readonly pts: number;
  readonly badge: string;
}

export type WaveKey = 'apr' | 'jul' | 'nov';

export interface WaveMeta {
  readonly key: WaveKey;
  readonly label: string;
  readonly defaultState: string;
}

export interface StateTile {
  readonly code: string;
  readonly col: number;
  readonly row: number;
  readonly levels: Record<WaveKey, 0 | 1 | 2 | 3 | 4>;
}

export const SITE: SiteConfig = {
  name: 'Michael Rygiel',
  role: 'Forward Deployed Engineer',
  company: 'Google Cloud',
  location: 'New York, NY',
  siteUrl: 'https://michaelrygiel.com',
  title: 'Michael Rygiel | Forward Deployed Engineer, Google Cloud',
  description:
    'Personal website of Michael Rygiel, Forward Deployed Engineer at Google Cloud in New York. Live interactive previews of Fantasy Co-Captain, How Long Has It Been Since?, RLGdle, and US COVID-19 Map.',
  bio: 'Previously ChromeOS and FordLabs. I work on AI systems by day and build fun projects on the side.',
  trustStrip: ['Google Cloud', 'ChromeOS', 'FordLabs', 'SoarTech', "U-M '18"],
  links: {
    linkedin: 'https://www.linkedin.com/in/michael-rygiel/',
    github: 'https://github.com/michaelrygiel',
    emailHref: 'mailto:michael.rygiel1@gmail.com',
  },
  footerCopyright: '© 2026 Michael Rygiel · New York, NY',
  footerDisclaimer: 'Personal site. Projects and views are my own.',
};

export const BUILDS: readonly BuildItem[] = [
  {
    id: 'fantasy-co-captain',
    title: 'Fantasy Co-Captain',
    status: 'Live',
    statusTone: 'live',
    description:
      'Public Sleeper league tool for dynasty and redraft player values, league power rankings, and trade checks. Read-only, no account needed.',
    stack: ['TypeScript', 'Sleeper API', 'Applied AI'],
    href: 'https://fantasycocaptain.com',
    domainLabel: 'fantasycocaptain.com',
    year: '2026',
    external: true,
  },
  {
    id: 'how-long-has-it-been-since',
    title: 'How Long Has It Been Since?',
    status: 'Live',
    statusTone: 'live',
    description:
      'Live day counters for sports rivalries and championship droughts across CFB, CBB, NFL, NBA, MLB, and NHL.',
    stack: ['Cloudflare Workers', 'D1', '636+ counters'],
    href: 'https://howlonghasitbeensince.com',
    domainLabel: 'howlonghasitbeensince.com',
    year: '2026',
    external: true,
  },
  {
    id: 'rlgdle',
    title: 'RLGdle',
    status: 'Live',
    statusTone: 'live',
    description:
      'Daily word game. Roll 7 random letters once a day. Whatever they spell scores, with badges and leaderboards.',
    stack: ['Cloudflare Workers', 'Daily Game'],
    href: 'https://rlgdle.com',
    domainLabel: 'rlgdle.com',
    year: '2026',
    external: true,
  },
  {
    id: 'covid-map',
    title: 'US COVID-19 Map',
    status: 'Live Archive',
    statusTone: 'archive',
    description:
      'Interactive D3 county and state outbreak map built during the 2020 COVID-19 Global Hackathon.',
    stack: ['D3.js', 'TopoJSON', 'GitHub Actions'],
    href: '/covid-map/',
    domainLabel: 'michaelrygiel.com/covid-map',
    year: '2020',
    external: false,
  },
];

export const EXPERIENCE: readonly ExperienceItem[] = [
  {
    company: 'Google Cloud',
    role: 'Forward Deployed Engineer',
    period: '2026 – Present',
    location: 'New York, NY',
    summary: 'Working with customers on applied AI and agent systems.',
    current: true,
  },
  {
    company: 'Google (ChromeOS)',
    role: 'Senior Software Engineer',
    period: '2021 – 2026',
    location: 'Boulder, CO',
    summary:
      'Worked on ChromeOS network health, including public Wi-Fi captive portal reliability. Later built AI/ML feedback clustering and agent systems to turn user feedback into insights and help tackle engineering backlogs.',
    links: [
      {
        label: 'Google Support Docs',
        href: 'https://support.google.com/chrome/a/answer/16216153?hl=en',
      },
      {
        label: 'Chrome Unboxed',
        href: 'https://chromeunboxed.com/chromeos-gets-its-last-update-of-2022/#:~:text=Captive%20Portal%20Improvements',
      },
    ],
  },
  {
    company: 'FordLabs (Ford Motor Company)',
    role: 'Software Engineer',
    period: '2019 – 2021',
    location: 'Ann Arbor, MI',
    summary:
      "Full-stack product engineering in Ford's software lab, including Find Your Ford and open-source PeopleMover.",
    links: [
      {
        label: 'ford.com/used',
        href: 'https://www.ford.com/used/',
      },
    ],
  },
  {
    company: 'Soar Technology',
    role: 'Software Engineer',
    period: '2017 – 2019',
    location: 'Ann Arbor, MI',
    summary: 'Machine learning data pipelines, Dockerized model APIs, and web interfaces.',
  },
];

export const EDUCATION: EducationItem = {
  school: 'University of Michigan',
  degree: 'B.S.E. with Honors in Computer Science, Minor in Mathematics',
  meta: '2018 · Ann Arbor, MI',
  location: 'Ann Arbor, MI',
  graduationYear: '2018',
};

export const CORE_TOOLS: readonly string[] = [
  'Python',
  'TypeScript',
  'Go',
  'SQL',
  'C++',
  'Gemini / ADK',
  'React',
  'Cloudflare Workers',
  'D1',
  'GCP',
  'BigQuery',
  'gRPC',
  'Docker',
  'D3.js',
];

export const TRADE_DATA: Record<TradeFormat, TradeFormatData> = {
  dynasty: {
    a1Name: 'B. Robinson · RB',
    a1: 6840,
    addonLabel: '2027 2nd Rd',
    addonVal: 1480,
    b1Name: 'J. Chase · WR',
    b1: 8410,
  },
  redraft: {
    a1Name: 'B. Robinson · RB',
    a1: 7950,
    addonLabel: 'J. Addison · WR',
    addonVal: 1340,
    b1Name: 'J. Chase · WR',
    b1: 8320,
  },
};

export const DROUGHT_COUNTERS: readonly DroughtCounterItem[] = [
  {
    id: 'nfl',
    tabLabel: 'NFL',
    label: 'Since the Jets won the Super Bowl',
    since: 'Jan 12, 1969',
    epochMs: Date.UTC(1969, 0, 12, 23, 30, 0),
  },
  {
    id: 'cfb',
    tabLabel: 'CFB',
    label: 'Since Texas A&M won a National Title',
    since: 'Jan 1, 1940',
    epochMs: Date.UTC(1940, 0, 1, 22, 0, 0),
  },
  {
    id: 'nhl',
    tabLabel: 'NHL',
    label: 'Since the Maple Leafs won the Stanley Cup',
    since: 'May 2, 1967',
    epochMs: Date.UTC(1967, 4, 2, 23, 0, 0),
  },
  {
    id: 'mlb',
    tabLabel: 'MLB',
    label: 'Since Cleveland won the World Series',
    since: 'Oct 11, 1948',
    epochMs: Date.UTC(1948, 9, 11, 22, 0, 0),
  },
];

export const RLGDLE_ROLLS: readonly RlgRoll[] = [
  { letters: ['Z', 'C', 'L', 'O', 'U', 'D', 'S'], match: [1, 6], word: 'CLOUDS', pts: 28, badge: '6-Letter Run' },
  { letters: ['Q', 'P', 'L', 'A', 'Y', 'E', 'R'], match: [1, 6], word: 'PLAYER', pts: 30, badge: '6-Letter Run' },
  { letters: ['B', 'L', 'I', 'T', 'Z', 'O', 'N'], match: [0, 4], word: 'BLITZ', pts: 32, badge: 'Rare Z' },
  { letters: ['K', 'N', 'I', 'G', 'H', 'T', 'S'], match: [0, 6], word: 'KNIGHTS', pts: 44, badge: 'Full 7!' },
  { letters: ['M', 'S', 'P', 'A', 'R', 'K', 'X'], match: [1, 5], word: 'SPARK', pts: 24, badge: '5-Letter Hit' },
  { letters: ['B', 'O', 'U', 'L', 'D', 'E', 'R'], match: [0, 6], word: 'BOULDER', pts: 42, badge: 'Full 7!' },
  { letters: ['P', 'I', 'X', 'E', 'L', 'S', 'M'], match: [0, 5], word: 'PIXELS', pts: 34, badge: 'Rare X' },
  { letters: ['W', 'F', 'R', 'O', 'S', 'T', 'Y'], match: [1, 6], word: 'FROSTY', pts: 31, badge: '6-Letter Run' },
  { letters: ['T', 'R', 'A', 'I', 'L', 'S', 'K'], match: [0, 5], word: 'TRAILS', pts: 26, badge: 'Lead-Off' },
  { letters: ['X', 'R', 'O', 'C', 'K', 'E', 'T'], match: [1, 6], word: 'ROCKET', pts: 29, badge: '6-Letter Run' },
  { letters: ['V', 'S', 'C', 'O', 'R', 'E', 'D'], match: [1, 6], word: 'SCORED', pts: 28, badge: '6-Letter Run' },
  { letters: ['J', 'G', 'A', 'M', 'E', 'R', 'S'], match: [1, 6], word: 'GAMERS', pts: 26, badge: '6-Letter Run' },
];

export const COVID_WAVES: readonly WaveMeta[] = [
  { key: 'apr', label: "Apr '20", defaultState: 'NY' },
  { key: 'jul', label: "Jul '20", defaultState: 'FL' },
  { key: 'nov', label: "Nov '20", defaultState: 'MI' },
];

export const SEVERITY_LABELS: readonly string[] = [
  'Low',
  'Moderate',
  'Elevated',
  'High',
  'Peak',
];

const RAW_STATE_GRID: readonly (readonly [string, number, number, 0 | 1 | 2 | 3 | 4, 0 | 1 | 2 | 3 | 4, 0 | 1 | 2 | 3 | 4])[] = [
  ['AK', 0, 0, 0, 1, 3], ['ME', 10, 0, 1, 0, 1],
  ['WI', 5, 1, 2, 2, 4], ['VT', 9, 1, 1, 0, 1], ['NH', 10, 1, 2, 0, 1],
  ['WA', 0, 2, 3, 2, 2], ['ID', 1, 2, 1, 3, 3], ['MT', 2, 2, 0, 1, 4], ['ND', 3, 2, 1, 2, 4],
  ['MN', 4, 2, 1, 2, 4], ['IL', 5, 2, 3, 2, 4], ['MI', 6, 2, 4, 1, 4], ['NY', 8, 2, 4, 1, 2],
  ['MA', 9, 2, 4, 1, 2], ['RI', 10, 2, 4, 1, 3],
  ['OR', 0, 3, 1, 2, 2], ['NV', 1, 3, 2, 3, 3], ['WY', 2, 3, 0, 1, 4], ['SD', 3, 3, 1, 1, 4],
  ['IA', 4, 3, 2, 2, 4], ['IN', 5, 3, 2, 2, 4], ['OH', 6, 3, 2, 2, 3], ['PA', 7, 3, 3, 1, 3],
  ['NJ', 8, 3, 4, 1, 2], ['CT', 9, 3, 4, 1, 2],
  ['CA', 0, 4, 2, 4, 2], ['UT', 1, 4, 1, 3, 4], ['CO', 2, 4, 2, 2, 3], ['NE', 3, 4, 1, 2, 4],
  ['MO', 4, 4, 1, 2, 3], ['KY', 5, 4, 1, 2, 3], ['WV', 6, 4, 1, 1, 2], ['VA', 7, 4, 2, 2, 2],
  ['MD', 8, 4, 3, 2, 2], ['DE', 9, 4, 3, 2, 2],
  ['AZ', 1, 5, 1, 4, 2], ['NM', 2, 5, 1, 2, 3], ['KS', 3, 5, 1, 2, 4], ['AR', 4, 5, 1, 3, 3],
  ['TN', 5, 5, 1, 3, 3], ['NC', 6, 5, 1, 3, 2], ['SC', 7, 5, 1, 4, 2], ['DC', 8, 5, 3, 1, 1],
  ['OK', 3, 6, 1, 3, 3], ['LA', 4, 6, 4, 4, 2], ['MS', 5, 6, 2, 4, 2], ['AL', 6, 6, 2, 4, 2],
  ['GA', 7, 6, 2, 4, 2],
  ['HI', 0, 7, 0, 1, 0], ['TX', 3, 7, 1, 4, 3], ['FL', 8, 7, 2, 4, 2],
];

export const COVID_STATES: readonly StateTile[] = RAW_STATE_GRID.map(
  ([code, col, row, apr, jul, nov]) => ({
    code,
    col,
    row,
    levels: { apr, jul, nov },
  }),
);
