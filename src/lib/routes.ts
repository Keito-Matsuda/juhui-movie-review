import type { Locale } from '../config/site';
export function route(locale: Locale, path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return path ? `${base}/${locale}/${path.replace(/\/$/, '')}/` : `${base}/${locale}/`;
}
