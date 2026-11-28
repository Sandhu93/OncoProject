import type { ChartQueue, ClinicalRole, QueueItem, StaffCapability } from '@oncotrack/contracts';

import { chartsText } from './phases';

/** One number on the home page. */
export interface TileData {
  label: string;
  value: number;
  note: string;
  /** Drawn in the brand colour: the number the person came for. */
  strong?: boolean;
}

export interface Shortcut {
  href: string;
  label: string;
  /** The one thing most worth doing from here, drawn as a button. */
  primary?: boolean;
}

/** What differs from role to role on the home page. Everything else on the page is shared. */
export interface RoleHome {
  /** One line, in plain words, of what this person does here. */
  tagline: string;
  /** Said when nothing is waiting for them. */
  allClear: string;
  /** Whether the longest-stuck charts (with someone else) are listed: oversight, so the consultant's. */
  showStuck: boolean;
  /** Whether Saturday updates are theirs to post. */
  postsWeekly: boolean;
}

/** A person with more than one role gets the home of the first they hold in this order. */
const ORDER: readonly ClinicalRole[] = [
  'CONSULTANT',
  'PHYSICIST',
  'SENIOR_RESIDENT',
  'JUNIOR_RESIDENT',
  'RADIOGRAPHER',
];

export const primaryRole = (roles: readonly ClinicalRole[]): ClinicalRole | null =>
  ORDER.find(role => roles.includes(role)) ?? null;

const HOMES: Record<ClinicalRole, RoleHome> = {
  CONSULTANT: {
    tagline: 'You see every chart and can step in on any of them.',
    allClear: 'That is everything for now. Everything else is in good hands.',
    showStuck: true,
    postsWeekly: false,
  },
  PHYSICIST: {
    tagline: 'Charts come to you once contouring is approved, to build and submit the plan.',
    allClear: 'No plans are waiting for you. Take a breath.',
    showStuck: false,
    postsWeekly: false,
  },
  SENIOR_RESIDENT: {
    tagline: 'Contouring comes to you to check before it goes to the consultant.',
    allClear: 'Nothing to check right now. Thank you for keeping things moving.',
    showStuck: false,
    postsWeekly: false,
  },
  JUNIOR_RESIDENT: {
    tagline: 'Contouring assigned to you appears here, and you record when treatment starts.',
    allClear: 'Nothing is assigned to you right now. A quiet moment is a good one.',
    showStuck: false,
    postsWeekly: true,
  },
  RADIOGRAPHER: {
    tagline: 'You give mould and CT Sim dates, record them done, and tell patients when to come.',
    allClear: 'No dates or calls waiting. Thank you for keeping the patients moving.',
    showStuck: false,
    postsWeekly: true,
  },
};

/** The home page's wording for a person: the first of their roles in {@link ORDER}, or the consultant's wording by default. */
export const homeFor = (roles: readonly ClinicalRole[]): RoleHome => HOMES[primaryRole(roles) ?? 'CONSULTANT'];

/** The numbers worth a glance. The consultant oversees everything; everyone else sees their own corner. */
export function tilesFor(
  roles: readonly ClinicalRole[],
  queue: ChartQueue,
  mine: readonly QueueItem[],
  stallDays: number,
): TileData[] {
  const urgent = mine.filter(item => item.priority === 'URGENT').length;
  const waiting: TileData = {
    label: 'Waiting for you',
    value: mine.length,
    note: urgent > 0 ? `${urgent} urgent` : 'none urgent',
    strong: true,
  };
  const role = primaryRole(roles) ?? 'CONSULTANT';

  if (role === 'CONSULTANT') {
    return [
      { label: 'Open charts', value: queue.totals.open, note: 'all phases' },
      waiting,
      { label: `Stuck ${stallDays}+ days`, value: queue.totals.stalled, note: 'with someone' },
      { label: 'In treatment', value: queue.totals.inTreatment, note: 'on the machine' },
      { label: 'Saturday updates due', value: queue.totals.saturdayUpdatesToCome, note: 'not yet in' },
    ];
  }

  const longest = [...mine].sort((a, b) => b.daysInStage - a.daysInStage)[0];
  const owed = queue.items.filter(item => item.weeklyMissing.some(owing => roles.includes(owing))).length;
  const tiles: TileData[] = [
    waiting,
    {
      label: 'Longest wait (days)',
      value: longest?.daysInStage ?? 0,
      note: longest ? longest.rtNumber : 'nothing waiting',
    },
  ];

  if (HOMES[role].postsWeekly || owed > 0) {
    tiles.push({ label: 'Saturday updates you owe', value: owed, note: owed === 0 ? 'all in' : chartsText(owed) });
  } else {
    tiles.push({ label: 'In treatment', value: queue.totals.inTreatment, note: 'on the machine' });
  }

  tiles.push({ label: 'Open charts', value: queue.totals.open, note: 'in the department' });

  return tiles;
}

/** Where a person is likely to go next from the home page: one main button and at most two quieter links. */
export function shortcutsFor(roles: readonly ClinicalRole[], capabilities: readonly StaffCapability[]): Shortcut[] {
  const role = primaryRole(roles);

  if (!role) return [];

  switch (role) {
    case 'CONSULTANT':
      return [
        { href: '/charts/new', label: 'Issue a new chart', primary: true },
        ...(capabilities.includes('EXPORT_REPORTS') ? [{ href: '/reports', label: 'Reports' }] : []),
        { href: '/calendar', label: 'Calendar' },
      ];
    case 'RADIOGRAPHER':
      return [
        { href: '/calendar', label: 'Mould and CT calendar', primary: true },
        { href: '/saturday', label: 'Saturday updates' },
      ];
    case 'JUNIOR_RESIDENT':
      return [
        { href: '/charts', label: 'All charts' },
        { href: '/saturday', label: 'Saturday updates' },
        { href: '/calendar', label: 'Calendar' },
      ];
    case 'SENIOR_RESIDENT':
      return [
        { href: '/charts', label: 'All charts' },
        { href: '/stages', label: 'Stages' },
      ];
    case 'PHYSICIST':
      return [
        { href: '/charts', label: 'All charts' },
        { href: '/stages', label: 'Stages' },
      ];
  }
}
