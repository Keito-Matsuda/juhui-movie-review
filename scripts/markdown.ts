import { parse, stringify } from 'yaml';
import { reviewSchema, translationSchema } from '../src/lib/schema.ts';

export function parseMarkdown(source: string) {
  const match = /^\uFEFF?---\s*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(source);
  if (!match) throw new Error('Expected YAML frontmatter followed by a Markdown body');
  const body = match[2].trim();
  if (!body) throw new Error('The review body is required');
  return { metadata: parse(match[1], {maxAliasCount: 0}), body };
}

export function markdown(data: object, body: string) {
  if (!body.trim()) throw new Error('The review body is required');
  const defined = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
  return `---\n${stringify(defined)}---\n\n${body.trim()}\n`;
}

export function parseReview(text: string) {
  const {metadata, body} = parseMarkdown(text);
  return { data: reviewSchema.parse(metadata), body };
}

export function parseTranslation(text: string) {
  const {metadata, body} = parseMarkdown(text);
  return { data: translationSchema.parse(metadata), body };
}
