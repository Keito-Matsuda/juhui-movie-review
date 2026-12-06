import { lstat, readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { z } from 'zod';
import { locales, site } from '../src/config/site.ts';
import { reviewSchema } from '../src/lib/schema.ts';
import { csvRows, exportFiles, markdownProperties, pageId, resolveMedia, titleFromFile } from './import-export.ts';
import { prepareImage } from './images.ts';
import { markdown } from './markdown.ts';
import { atomicWrite, exists, hash, initWorkspace, readLimited, regularFile, reviewDir, safePath, workspace } from './storage.ts';

const sourceSchema = z.array(z.object({
  sourceId: z.string().trim().min(1).max(500),
  fields: z.record(z.string(), z.unknown()),
  body: z.string().optional(),
  images: z.array(z.object({
    file: z.string().optional(), url: z.string().optional(), alt: z.string().optional(),
    kind: z.enum(['poster', 'cover', 'gallery']).default('gallery'),
  })).default([]),
  unsupported: z.array(z.string()).default([]),
  document: z.string().optional(),
})).max(5000);
type Entry = z.output<typeof sourceSchema>[number];
const names = {
  title: /^(title|name|タイトル|映画タイトル|제목|영화 제목|t[ií]tulo|nombre)$/i,
  originalTitle: /^(original title|原題|원제|t[ií]tulo original)$/i,
  rating: /^(rating|score|評価|평점|puntuaci[oó]n)$/i,
  releaseYear: /^(release year|year|公開年|개봉 연도|año)$/i,
  watchedDate: /^(watchedDate|watched date|鑑賞日|감상일|fecha de visionado)$/i,
  publishedDate: /^(publishedDate|published date|投稿日|게시일|fecha de publicaci[oó]n)$/i,
  directors: /^(directors?|監督|감독|direcci[oó]n)$/i,
  genres: /^(genres?|ジャンル|장르|g[eé]nero)$/i,
  tags: /^(tags?|タグ|태그|etiquetas)$/i,
  language: /^(language|言語|언어|idioma)$/i,
  body: /^(review|body|レビュー|感想|리뷰|감상|reseña)$/i,
  favorite: /^(favorite|お気に入り|즐겨찾기|favorita)$/i,
  spoiler: /^(spoiler|ネタバレ|스포일러)$/i,
};
type Field = keyof typeof names;
const mappings = z.strictObject(Object.fromEntries(Object.keys(names).map(field => [field, z.string().min(1).optional()])));
const checkpointSchema = z.record(z.string(), z.string().regex(/^[a-f0-9]{64}$/));
const yes = (value: unknown) => value === true || (typeof value === 'string' && /^(true|yes|checked)$/i.test(value.trim()));
const strings = (value: unknown) => (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[,、]/) : [])
  .filter((item): item is string => typeof item === 'string').map(value => value.trim()).filter(Boolean);
const number = (value: unknown) => typeof value === 'number' ? value : typeof value === 'string' && /^\d+(\.\d+)?$/.test(value.trim()) ? Number(value) : undefined;
const string = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : undefined;
const genreCodes: Record<string,string> = {
  drama:'drama', ドラマ:'drama', 드라마:'drama', sf:'science-fiction', 'sci-fi':'science-fiction',
  romance:'romance', 恋愛:'romance', 로맨스:'romance', comedia:'comedy', comedy:'comedy',
};
const toGenre = (value: string) => genreCodes[value.toLowerCase()] ?? (/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/i.test(value) ? value.toLowerCase().replaceAll(' ', '-') : undefined);

function fieldValues(entry: Entry, map: Partial<Record<Field, unknown>>) {
  return (field: Field): unknown => {
    const explicit = map[field];
    const key = typeof explicit === 'string' ? explicit : Object.keys(entry.fields).find(key => names[field].test(key.trim()));
    return key === undefined ? undefined : entry.fields[key];
  };
}

export async function importReviews(input: string, options: {limit?: number; start?: number; mapping?: string; language?: string; dryRun?: boolean} = {}) {
  await initWorkspace();
  const path = await safePath(workspace, input);
  const isDirectory = (await lstat(path)).isDirectory();
  const mapping = options.mapping
    ? mappings.parse(JSON.parse((await readLimited(await regularFile(workspace, options.mapping))).toString('utf8')))
    : {};
  const isProperty = (name: string) => Object.values(names).some(pattern => pattern.test(name)) || Object.values(mapping).includes(name);
  const blobs = new Map<string, Buffer>();
  let entries: Entry[];
  if (!isDirectory && path.endsWith('.json')) {
    const data = await readLimited(await regularFile(workspace, path));
    entries = sourceSchema.parse(JSON.parse(data.toString()));
  } else {
    const files = await exportFiles(path, isDirectory);
    for (const file of files) blobs.set(file.name, file.data);
    const documents = files.filter(file => /\.md$/i.test(file.name));
    const rows = files.filter(file => /\.csv$/i.test(file.name)).flatMap(file => csvRows(file.data.toString('utf8')).map(row => ({file: file.name, row})));
    const used = new Set<string>();
    const data = rows.map(({row, file}, index) => {
      const title = fieldValues({sourceId: '', fields: row, images: [], unsupported: []}, mapping)('title');
      const matches = documents.filter(doc => title && (doc.name === title || titleFromFile(doc.name) === title));
      const doc = matches.length === 1 ? matches[0] : undefined;
      if (doc) used.add(doc.name);
      const rowKey = hash(JSON.stringify(row)).slice(0, 32);
      const key = doc ? pageId(basename(doc.name, '.md')) ?? doc.name : `${file}:${rowKey}`;
      const parsed = doc ? markdownProperties(doc.data.toString('utf8'), isProperty) : undefined;
      return {sourceId: key, fields: {...parsed?.properties, ...row, ...(title ? {title} : {})}, body: parsed?.body, document: doc?.name, images: [], unsupported: matches.length > 1 ? [`Ambiguous Markdown match at CSV row ${index + 1}`] : []};
    });
    for (const doc of documents.filter(file => !used.has(file.name))) {
      const extracted = markdownProperties(doc.data.toString('utf8'), isProperty);
      data.push({sourceId: pageId(basename(doc.name, '.md')) ?? doc.name,
        fields: {...extracted.properties, title: extracted.title ?? titleFromFile(doc.name)}, body: extracted.body,
        images: [], document: doc.name, unsupported: []});
    }
    entries = data;
  }

  const fallbackLocale = z.enum(locales).parse(options.language ?? site.defaultLocale);
  const checkpoint = await safePath(resolve(workspace, 'checkpoints'), 'notion.json');
  const state = await exists(checkpoint) ? checkpointSchema.parse(JSON.parse(await readFile(checkpoint, 'utf8'))) : {};
  const start = options.start ?? 0;
  const limit = options.limit ?? 5;
  if (!Number.isInteger(start) || start < 0 || !Number.isInteger(limit) || limit < 1 || limit > 200) throw new Error('Start at zero or higher and use a batch size of 1 to 200.');
  const batch = entries.slice(start, start + limit);
  const report = {detected: entries.length, obtained: batch.length, converted: 0, duplicate: 0, failed: 0,
    imagesAvailable: 0, imagesMissing: 0, awaitingApproval: 0, start, next: start + batch.length < entries.length ? start + batch.length : null as number | null,
    dryRun: !!options.dryRun, rows: [] as {id: string; status: string; notes: string[]}[]};

  for (const entry of batch) {
    const reviewId = `notion-${hash(entry.sourceId).slice(0, 24)}`;
    const notes = [...entry.unsupported];
    try {
      const read = fieldValues(entry, mapping);
      const title = string(read('title'));
      const body = entry.body?.trim() || string(read('body'));
      if (!title || !body) throw new Error(`Missing ${[!title && 'title', !body && 'body'].filter(Boolean).join(' and ')}`);
      const candidateLocale = z.enum(locales).safeParse(read('language'));
      if (!candidateLocale.success) notes.push(`Review language defaults to ${fallbackLocale}. Verify before publishing.`);
      const fields = {
        id: reviewId, title, originalTitle: string(read('originalTitle')), releaseYear: number(read('releaseYear')),
        language: candidateLocale.success ? candidateLocale.data : fallbackLocale,
        rating: number(read('rating')), watchedDate: string(read('watchedDate')),
        publishedDate: string(read('publishedDate')) ?? new Date().toISOString().slice(0, 10),
        directors: strings(read('directors')), genres: strings(read('genres')).flatMap(genre => {
          const code = toGenre(genre);
          if (!code) notes.push(`Genre needs mapping: ${genre}`);
          return code ?? [];
        }),
        tags: strings(read('tags')), favorite: yes(read('favorite')), spoiler: yes(read('spoiler')), draft: true,
      };
      for (const field of ['rating', 'releaseYear', 'watchedDate', 'publishedDate'] as const) {
        if (read(field) == null || read(field) === '') notes.push(`Missing ${field}`);
        else if (fields[field] === undefined) notes.push(`Review the original value for ${field}`);
      }
      const validated = reviewSchema.safeParse(fields);
      if (!validated.success) {
        for (const issue of validated.error.issues) {
          const key = issue.path[0];
          if (key === 'rating' || key === 'releaseYear' || key === 'watchedDate') fields[key] = undefined;
          else if (key === 'publishedDate') fields.publishedDate = new Date().toISOString().slice(0, 10);
          else throw validated.error;
          notes.push(`Review the original value for ${String(key)}`);
        }
      }
      const draftPath = await safePath(resolve(workspace, 'drafts'), `${reviewId}.md`);
      const publicPath = await safePath(reviewDir, `${reviewId}.md`);
      const signature = hash(JSON.stringify({entry, mapping, fallbackLocale,
        archiveMedia: entry.document ? [...body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)].map(match => {
          const bytes = resolveMedia(blobs, entry.document!, match[2]);
          return bytes ? hash(bytes) : null;
        }) : []}));
      const wasImported = state[reviewId] === signature;
      if (wasImported || await exists(draftPath) || await exists(publicPath)) {
        report.duplicate++;
        if (!wasImported) notes.push('Source data or mapping changed. Compare the input with the saved review.');
        report.rows.push({id: reviewId, status: wasImported ? 'already imported' : 'comparison required', notes});
        continue;
      }
      const references = [...entry.images];
      if (entry.document) for (const match of body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
        references.push({url: match[2], alt: match[1], kind:'gallery'});
      }
      let poster: string | undefined;
      let posterAlt: string | undefined;
      for (const ref of references) {
        try {
          const bytes = ref.file ? await readLimited(await regularFile(workspace, ref.file), 30_000_000)
            : entry.document && ref.url ? resolveMedia(blobs, entry.document, ref.url) : undefined;
          if (!bytes) throw new Error('Local image is unavailable');
          report.imagesAvailable++;
          if (ref.kind !== 'poster' || poster || !ref.file) {
            notes.push('Image retained in the source export. Select one official original-language poster for the review.');
            continue;
          }
          if (!options.dryRun) {
            const image = await prepareImage(ref.file, 'poster', reviewId);
            poster = image.reference;
            posterAlt = ref.alt?.trim() || title;
          }
        } catch {
          report.imagesMissing++;
          notes.push(`Image needs attention (${ref.kind}). Ask for a local copy or check the export.`);
        }
      }
      const data = reviewSchema.parse({...fields, poster, posterAlt});
      if (!options.dryRun) {
        await atomicWrite(resolve(workspace, 'drafts'), `${reviewId}.md`, markdown(data, body));
        state[reviewId] = signature;
        await atomicWrite(resolve(workspace, 'checkpoints'), 'notion.json', JSON.stringify(state, null, 2), true);
      }
      report.converted++;
      report.awaitingApproval++;
      report.rows.push({id: reviewId, status: options.dryRun ? 'ready for import' : 'private draft', notes});
    } catch (error) {
      report.failed++;
      report.rows.push({id: reviewId, status: 'failed', notes: [...notes, (error as Error).message]});
    }
  }
  if (!options.dryRun) await atomicWrite(resolve(workspace, 'migration-reports'), `notion-${Date.now()}-${process.pid}.json`, JSON.stringify(report, null, 2));
  return report;
}

async function main() {
  const [input, ...args] = process.argv.slice(2);
  if (!input) throw new Error('Provide a workspace-relative JSON, Markdown, CSV, ZIP or export directory.');
  const option = (name: string) => args.find(value => value.startsWith(`--${name}=`))?.slice(name.length + 3);
  const limit = option('limit');
  const start = option('start');
  const report = await importReviews(input, {
    limit: limit === undefined ? undefined : Number(limit), start: start === undefined ? undefined : Number(start),
    mapping: option('mapping'), language: option('language'), dryRun: args.includes('--dry-run'),
  });
  console.log(JSON.stringify(report, null, 2));
  if (report.failed) process.exitCode = 1;
}
if (process.argv[1] === import.meta.filename) main().catch(error => {console.error(error.message); process.exitCode = 1;});
