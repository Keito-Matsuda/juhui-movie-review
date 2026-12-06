import en from './en';
import es from './es';
import ja from './ja';
import ko from './ko';
import type { Locale } from '../config/site';
export const messages = { en, es, ja, ko };
export const languageNames: Record<Locale, string> = { ko: '한국어', ja: '日本語', en: 'English', es: 'Español' };
export const genreName = (genre: string, locale: Locale) =>
  (messages[locale].genreNames as Record<string, string>)[genre] ?? genre.replaceAll('-', ' ');
export const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));
