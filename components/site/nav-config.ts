/**
 * One source for every navigation surface: desktop header, tablet More menu,
 * phone bottom bar and More sheet, and the footer.
 *
 * Labels follow Audit v2 (Teams, Creators) while the URLs stay /divisions and
 * /streamers. Items marked `ready: false` point at pages that don't exist yet
 * and are left out everywhere until they ship.
 */

export interface NavItem {
  href: string;
  label: string;
  ready?: boolean;
}

const TEAMS: NavItem = { href: '/divisions', label: 'Teams' };
const MATCHES: NavItem = { href: '/matches', label: 'Matches', ready: false };
const FCX: NavItem = { href: '/fcx', label: 'FCX' };
const CREATORS: NavItem = { href: '/streamers', label: 'Creators' };
const NEWS: NavItem = { href: '/news', label: 'News' };
const PARTNERS: NavItem = { href: '/partners', label: 'Partners' };

/** Explore links, in menu order. */
export const EXPLORE_LINKS: NavItem[] = [TEAMS, MATCHES, FCX, CREATORS, NEWS, PARTNERS];

/** The Club group: About now, Contact / Join / FAQ once their pages exist. */
export const CLUB_LINKS: NavItem[] = [
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact', ready: false },
  { href: '/join', label: 'Join', ready: false },
  { href: '/faq', label: 'FAQ', ready: false },
];

export const LEGAL_LINKS: NavItem[] = [
  { href: '/privacy', label: 'Privacy policy' },
  { href: '/terms', label: 'Terms of service' },
];

/** The one persistent call to action. Points at FCX until the registration form ships. */
export const JOIN_FCX: NavItem = { href: '/fcx', label: 'Join FCX' };

/** Tablet keeps these in the bar and moves everything else under More. */
export const TABLET_PRIMARY: NavItem[] = [TEAMS, MATCHES, FCX, CREATORS];
export const TABLET_MORE: NavItem[] = [NEWS, PARTNERS, ...CLUB_LINKS];

/** Phone bottom bar slots (Home and More are added by the bar itself). */
export const PHONE_BAR: NavItem[] = [MATCHES, FCX, CREATORS];
export const PHONE_MORE: NavItem[] = [TEAMS, NEWS, PARTNERS, ...CLUB_LINKS];

/** False for a page that doesn't exist yet, so "All matches →" style links can hide. */
export function isReady(href: string): boolean {
  const item = [...EXPLORE_LINKS, ...CLUB_LINKS].find((link) => link.href === href);
  return item?.ready !== false;
}

export function visible(items: NavItem[]): NavItem[] {
  return items.filter((item) => item.ready !== false);
}

export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
