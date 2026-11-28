/** Site-wide facts used by metadata, navigation and `astro.config.mjs`. */
export const SITE = {
  name: 'Keycheck',
  url: 'https://keycheck.arshadakl.in',
  image: '/og.png',
  creator: { name: 'arshadakl.in', url: 'https://arshadakl.in' },
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Tester' },
  { href: '/blog/', label: 'Blog' },
  { href: '/about/', label: 'About' },
] as const;

/** Appends the site name only while the title stays short enough to show in full in search results. */
export function pageTitle(title: string): string {
  const branded = `${title} | ${SITE.name}`;
  return title.includes(SITE.name) || branded.length > 60 ? title : branded;
}
