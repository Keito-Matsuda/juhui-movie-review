import type { Locale } from '../config/site';
export function route(locale: Locale, path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${locale}/${path.replace(/\/$/, '')}/`;
}
