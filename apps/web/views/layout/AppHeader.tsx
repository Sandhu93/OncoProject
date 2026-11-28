import type { ClinicalRole, StaffCapability } from '@oncotrack/contracts';

import { navFor, type NavItem, type NavKey } from './nav';
import NotificationBell from './NotificationBell';
import SiteMenu, { type MenuLink } from './SiteMenu';

interface AppHeaderProps {
  /** The page the user is on, so its link can be marked as current. */
  current: NavKey;
  fullName: string;
  /** Their roles decide which links sit in the bar and which are under the account button. */
  roles?: readonly ClinicalRole[];
  /** What the person may do beyond their role. Staff, Reports and Audit show only to those who hold them. */
  capabilities?: readonly StaffCapability[];
}

/** Navigation for every signed-in page: links in the bar when there is room, a menu button when there is not. */
export default function AppHeader({ current, fullName, roles = [], capabilities = [] }: AppHeaderProps) {
  const { primary, more } = navFor(roles, capabilities);
  const toLink = (item: NavItem): MenuLink => ({ href: item.href, label: item.label, current: current === item.key });

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="border-b border-line bg-surface">
        <SiteMenu
          fullName={fullName}
          primary={primary.map(toLink)}
          more={more.map(toLink)}
          bell={<NotificationBell current={current === 'notifications'} />}
        />
      </header>
    </>
  );
}
