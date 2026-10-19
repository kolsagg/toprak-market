import {LECHUZA_BASE_PATH} from '~/lib/lechuza';

/** Yoldaki locale önekini (ör. /en-us) korur; yoksa yalnız alt site kökü döner. */
export function lechuzaBasePath(pathname: string): string {
  const match = pathname.match(/^(\/[a-z]{2}-[a-z]{2})\//i);
  return `${match ? match[1] : ''}${LECHUZA_BASE_PATH}`;
}
