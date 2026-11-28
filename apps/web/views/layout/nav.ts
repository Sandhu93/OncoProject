import type { ClinicalRole, StaffCapability } from '@oncotrack/contracts';

export type NavKey =
  | 'dashboard'
  | 'overview'
  | 'calendar'
  | 'saturday'
  | 'stages'
  | 'charts'
  | 'workflow'
  | 'staff'
  | 'audit'
  | 'reports'
  | 'notifications';

export interface NavItem {
  key: NavKey;
  href: string;
  label: string;
  needs?: StaffCapability;
}

export const NAV_ITEMS: Record<Exclude<NavKey, 'notifications'>, NavItem> = {
  dashboard: { key: 'dashboard', href: '/dashboard', label: 'Home' },
  charts: { key: 'charts', href: '/charts', label: 'Charts' },
  calendar: { key: 'calendar', href: '/calendar', label: 'Calendar' },
  saturday: { key: 'saturday', href: '/saturday', label: 'Saturday updates' },
  stages: { key: 'stages', href: '/stages', label: 'Stages' },
  reports: { key: 'reports', href: '/reports', label: 'Reports', needs: 'EXPORT_REPORTS' },
  overview: { key: 'overview', href: '/overview', label: 'Overview' },
  workflow: { key: 'workflow', href: '/workflow', label: 'Workflow' },
  staff: { key: 'staff', href: '/staff', label: 'Staff', needs: 'MANAGE_STAFF' },
  audit: { key: 'audit', href: '/audit', label: 'Audit trail', needs: 'VIEW_AUDIT' },
};

type Key = keyof typeof NAV_ITEMS;

/** Every page in the order the "more" menu lists them after the bar's own links. */
const EVERYTHING: readonly Key[] = [
  'dashboard',
  'charts',
  'calendar',
  'saturday',
  'reports',
  'overview',
  'stages',
  'workflow',
  'staff',
  'audit',
];

/** What each role reaches for every day: these go in the bar; every other page is under the account button. */
const DAILY: Record<ClinicalRole, readonly Key[]> = {
  CONSULTANT: ['dashboard', 'charts', 'calendar', 'saturday', 'reports'],
  SENIOR_RESIDENT: ['dashboard', 'charts', 'calendar', 'saturday', 'reports'],
  JUNIOR_RESIDENT: ['dashboard', 'charts', 'saturday', 'calendar', 'reports'],
  RADIOGRAPHER: ['dashboard', 'calendar', 'charts', 'saturday', 'reports'],
  PHYSICIST: ['dashboard', 'charts', 'stages', 'reports'],
};

/** The links for a person: daily ones for the bar, the rest for the account menu. Pages they may not open are left out. */
export function navFor(
  roles: readonly ClinicalRole[],
  capabilities: readonly StaffCapability[],
): { primary: NavItem[]; more: NavItem[] } {
  const role = (['CONSULTANT', 'PHYSICIST', 'SENIOR_RESIDENT', 'JUNIOR_RESIDENT', 'RADIOGRAPHER'] as const).find(r =>
    roles.includes(r),
  );
  const daily = DAILY[role ?? 'CONSULTANT'];
  const allowed = (key: Key) => {
    const needs = NAV_ITEMS[key].needs;

    return !needs || capabilities.includes(needs);
  };

  return {
    primary: daily.filter(allowed).map(key => NAV_ITEMS[key]),
    more: EVERYTHING.filter(key => !daily.includes(key) && allowed(key)).map(key => NAV_ITEMS[key]),
  };
}
