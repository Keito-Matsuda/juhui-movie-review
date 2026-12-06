import { getCollection } from 'astro:content';
import { site, type Locale } from '../config/site';

export const draftMode = import.meta.env.DEV && import.meta.env.MODE === 'drafts';
export async function getReviews() {
  const published = await getCollection('reviews', ({data}) => !data.draft && (site.showSamples || !data.sample));
  const drafts = draftMode ? await getCollection('drafts', ({data}) =>
    data.draft && !(data.id.startsWith('notion-') && /^a[ñn]o\s+\d+$/iu.test(data.title)),
  ) : [];
  const draftIds = new Set(drafts.map(entry => entry.data.id));
  return [...drafts, ...published.filter(entry => !draftIds.has(entry.data.id))]
    .sort((a, b) => b.data.publishedDate.localeCompare(a.data.publishedDate) || a.data.id.localeCompare(b.data.id));
}
export type ReviewEntry = Awaited<ReturnType<typeof getReviews>>[number];

export async function getTranslations() {
  const published = await getCollection('translations', ({data}) => !data.draft);
  const drafts = draftMode ? await getCollection('draftTranslations', ({data}) => data.draft) : [];
  const byReview = new Map<string, Map<Locale, (typeof published | typeof drafts)[number]>>();
  for (const entry of [...published, ...drafts]) {
    const {reviewId, language} = entry.data;
    const languages = byReview.get(reviewId) ?? new Map();
    languages.set(language, entry);
    byReview.set(reviewId, languages);
  }
  return byReview;
}

type Translations = Awaited<ReturnType<typeof getTranslations>>;
export function reviewDisplay(entry: ReviewEntry, locale: Locale, translations: Translations) {
  const data = entry.data;
  const translation = locale !== data.language ? translations.get(data.id)?.get(locale) : undefined;
  const localizedTitle = data.localizedTitles?.[locale]?.title ?? translation?.data.title;
  const body = translation ?? entry;
  return {
    title: localizedTitle ?? data.title,
    titleLanguage: localizedTitle ? locale : data.language,
    body,
    excerpt: data.spoiler ? '' : excerpt(body.data.excerpt, body.body),
  };
}

function excerpt(custom: string | undefined, body: string | undefined) {
  const plain = custom ?? (body ?? '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '').replace(/[#*_`>|]/g, '').replace(/\s+/g, ' ').trim();
  return plain.length > 150 ? `${plain.slice(0, 147).trimEnd()}…` : plain;
}
