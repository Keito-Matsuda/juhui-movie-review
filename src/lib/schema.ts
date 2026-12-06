import { z } from 'zod';
import { locales } from '../config/site.ts';

export const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const date = z.preprocess(value => value instanceof Date ? value.toISOString().slice(0, 10) : value, z.iso.date());
const optional = <T extends z.ZodType>(type: T) => type.nullish().transform(value => value ?? undefined);
const externalUrl = z.url({protocol: /^https$/});
const titleCredit = z.strictObject({
  title: z.string().trim().min(1),
  source: externalUrl,
  region: z.string().trim().min(1).optional(),
});
const artCredit = z.strictObject({
    caption: z.record(z.enum(locales), z.string().trim().min(1)),
    author: z.string().trim().min(1),
    source: externalUrl,
    license: z.string().trim().min(1),
    licenseUrl: optional(externalUrl),
    showLinks: z.boolean().optional(),
  });
const image = z.string().regex(/^(movies|profile|placeholders)\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.webp$/);
export const reviewSchema = z.strictObject({
  id,
  movieId: optional(id),
  title: z.string().trim().min(1),
  originalTitle: optional(z.string()),
  officialUrl: optional(externalUrl),
  officialArtworkUrl: optional(externalUrl),
  localizedTitles: z.partialRecord(z.enum(locales), titleCredit).optional(),
  releaseYear: optional(z.number().int().min(1870).max(2200)),
  directors: z.array(z.string()).default([]),
  directorNames: z.strictObject({
    nativeLanguage: z.string().regex(/^[a-z]{2,3}$/),
    english: z.array(z.string().trim().min(1)).min(1),
  }).optional(),
  genres: z.array(id).default([]),
  rating: optional(z.number().min(0).max(5).multipleOf(0.5)),
  watchedDate: optional(date),
  publishedDate: date,
  updatedDate: optional(date),
  language: z.enum(locales),
  favorite: z.boolean().default(false),
  spoiler: z.boolean().default(false),
  sample: z.boolean().default(false),
  draft: z.boolean().default(false),
  poster: optional(image),
  posterAlt: optional(z.string()),
  posterCredit: artCredit.optional(),
  cover: optional(image),
  coverAlt: optional(z.string()),
  coverCredit: artCredit.optional(),
  gallery: z.array(z.object({ path: image, alt: z.string().trim().min(1) })).default([]),
  tags: z.array(z.string()).default([]),
  excerpt: optional(z.string()),
});
export const translationSchema = z.strictObject({
  reviewId: id,
  title: optional(z.string().trim().min(1)),
  excerpt: optional(z.string().trim().min(1)),
  language: z.enum(locales),
  draft: z.boolean().default(false),
});
export type ReviewData = z.output<typeof reviewSchema>;
