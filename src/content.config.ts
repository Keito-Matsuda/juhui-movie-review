import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { reviewSchema, translationSchema } from './lib/schema.ts';

const draftMode = import.meta.env.DEV && import.meta.env.MODE === 'drafts';
const emptyInPublicBuild: Loader = { name: 'private-preview-only', async load({store}) { store.clear(); } };
const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
  schema: reviewSchema,
});
// Review title evidence lives with the review; translated prose has its own collection.
const translations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/translations' }),
  schema: translationSchema,
});
const drafts = defineCollection({
  loader: draftMode ? glob({ pattern: '**/*.md', base: './workspace/drafts' }) : emptyInPublicBuild,
  schema: reviewSchema,
});
const draftTranslations = defineCollection({
  loader: draftMode ? glob({ pattern: '**/*.md', base: './workspace/translations' }) : emptyInPublicBuild,
  schema: translationSchema,
});

export const collections = { reviews, translations, drafts, draftTranslations };
