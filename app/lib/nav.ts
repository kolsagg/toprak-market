/**
 * Navigation entries shared by the header drawers (desktop "Hakkımızda" aside,
 * the mobile burger menu and the search panel's empty state). Kept out of the
 * components so the header and the page layout can both read them without
 * importing each other.
 */
export type HeaderCollection = {id: string; title: string; handle: string};

export const ABOUT_LINKS: Array<[string, string]> = [
  ['Hikayemiz', '/hakkimizda'],
  ['İletişime Geç', '/iletisim'],
  ['SSS', '/sss'],
  ['Blog', '/blogs'],
];
