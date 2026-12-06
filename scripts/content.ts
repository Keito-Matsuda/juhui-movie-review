import { randomUUID } from 'node:crypto';
import { basename, resolve } from 'node:path';
import { readFile, unlink } from 'node:fs/promises';
import { locales, site } from '../src/config/site.ts';
import { id, reviewSchema, translationSchema, type ReviewData } from '../src/lib/schema.ts';
import { parseReview, parseTranslation, markdown } from './markdown.ts';
import { artworkDir, atomicWrite, exists, hash, initWorkspace, listFiles, regularFile, reviewDir, root, safePath, translationDir, workspace } from './storage.ts';

const drafts = resolve(workspace, 'drafts');
const translations = resolve(workspace, 'translations');
const checks = resolve(workspace, 'checkpoints');
const privateImages = resolve(workspace, 'images');
const date = () => new Date().toISOString().slice(0, 10);
const fileName = (value: string) => `${id.parse(value)}.md`;
const read = (file: string) => readFile(file, 'utf8');

export async function writeReview(input: unknown, previous?: ReviewData) {
  if (!input || typeof input !== 'object') throw new Error('Expected a review object');
  const {body, ...fields} = input as Record<string, unknown>;
  if (typeof body !== 'string' || !body.trim()) throw new Error('The review body is required');
  const data = reviewSchema.parse({
    id: randomUUID(), language: site.defaultLocale, publishedDate: date(), ...previous, ...fields,
    ...(previous ? {id: previous.id, updatedDate: date()} : {}),
    draft: true,
  });
  return {data, body};
}

async function imageReferences(data: ReviewData, directory: string) {
  const references = [data.poster, data.cover, ...data.gallery.map(item => item.path)].filter((path): path is string => !!path);
  for (const path of references) {
    if (directory === privateImages && await exists(await safePath(privateImages, path))) {
      await regularFile(privateImages, path);
    } else await regularFile(artworkDir, path);
  }
  return references;
}

function checkFilmPoster(data: ReviewData, filmPosters: Map<string, string>) {
  if (data.cover || data.gallery.length) throw new Error(`Use only the official poster for ${data.id}.`);
  if (data.poster) {
    const film = data.movieId ?? data.id;
    const existing = filmPosters.get(film);
    if (existing && existing !== data.poster) throw new Error(`Use the same poster for every review of ${film}.`);
    filmPosters.set(film, data.poster);
  }
}

export async function validateContent(checkUnusedImages = false) {
  const entries = new Map<string, ReviewData>();
  const referencedImages = new Set<string>();
  const filmPosters = new Map<string, string>();
  for (const file of (await listFiles(reviewDir)).filter(file => file.endsWith('.md'))) {
    const {data} = parseReview(await read(file));
    if (data.draft || entries.has(data.id) || basename(file) !== fileName(data.id)) {
      throw new Error(`Invalid public review or duplicate ID: ${basename(file)}`);
    }
    entries.set(data.id, data);
    checkFilmPoster(data, filmPosters);
    for (const path of await imageReferences(data, artworkDir)) referencedImages.add(path);
  }
  const keys = new Set<string>();
  for (const file of (await listFiles(translationDir)).filter(file => file.endsWith('.md'))) {
    const {data} = parseTranslation(await read(file));
    const original = entries.get(data.reviewId);
    const key = `${data.reviewId}.${data.language}.md`;
    if (data.draft || !original || original.language === data.language || keys.has(key) || basename(file) !== key) {
      throw new Error(`Invalid public translation: ${basename(file)}`);
    }
    keys.add(key);
  }
  if (site.profile.image) await regularFile(artworkDir, site.profile.image);
  if (checkUnusedImages) {
    if (site.profile.image) referencedImages.add(site.profile.image);
    for (const file of await listFiles(artworkDir)) {
      const path = file.slice(artworkDir.length + 1);
      if (basename(file) === '.DS_Store') continue;
      if (!referencedImages.has(path)) {
        throw new Error(`Unused public artwork: ${path}. Keep unused images under workspace/ before publishing.`);
      }
    }
  }
  return entries.size;
}

async function backup(file: string) {
  const copy = `${Date.now()}-${randomUUID()}/${basename(file)}`;
  return atomicWrite(resolve(workspace, 'backups'), copy, await readFile(file));
}

async function promote(reviewId: string, approved: boolean) {
  const name = fileName(reviewId);
  const input = await regularFile(drafts, name);
  const {data, body} = parseReview(await read(input));
  if (data.id !== reviewId || !data.draft) throw new Error('Draft ID or status is invalid');
  const output = await safePath(reviewDir, name);
  const revision = await safePath(checks, `edit-${reviewId}.sha256`);
  const outputExists = await exists(output);
  const original = outputExists ? await read(output) : undefined;
  const expected = await exists(revision) ? (await read(revision)).trim() : undefined;
  if (original && expected !== hash(original)) throw new Error('Published review changed. Compare both versions before continuing.');
  if (data.cover || data.gallery.length) throw new Error(`Use only the official poster for ${data.id}.`);
  const refs = await imageReferences(data, privateImages);
  const images = new Map<string, Buffer>();
  for (const ref of new Set(refs)) {
    const candidate = await safePath(privateImages, ref);
    if (!await exists(candidate)) continue;
    const buffer = await readFile(await regularFile(privateImages, ref));
    const publicPath = await safePath(artworkDir, ref);
    if (await exists(publicPath)) {
      if (!(await readFile(await regularFile(artworkDir, ref))).equals(buffer)) {
        throw new Error(`An existing image has the same name: ${ref}. Use a new filename.`);
      }
    } else images.set(ref, buffer);
  }
  if (!approved) return {review: name, images: refs, dryRun: true};
  for (const [ref, buffer] of images) await atomicWrite(artworkDir, ref, buffer);
  if (outputExists) await backup(output);
  await atomicWrite(reviewDir, name, markdown({...data, draft: false, publishedDate: original ? data.publishedDate : date()}, body), outputExists);
  if (data.poster) {
    const stagedPoster = await safePath(privateImages, data.poster);
    if (await exists(stagedPoster)) await unlink(stagedPoster);
  }
  await backup(input);
  await unlink(input);
  if (expected) await unlink(revision);
  return {review: name, images: refs};
}

async function main() {
  const [command, arg, ...flags] = process.argv.slice(2);
  const approved = flags.includes('--approved');
  if (command === 'validate') return console.log(`Validated ${await validateContent(arg === '--public-images')} public reviews.`);
  await initWorkspace();
  if (command === 'init') return console.log('Private workspace is ready.');
  if (command === 'add') {
    const input = JSON.parse(await read(await regularFile(workspace, arg)));
    const {data, body} = await writeReview(input);
    const name = fileName(data.id);
    if (await exists(await safePath(reviewDir, name))) throw new Error('Review ID is already published');
    return console.log(await atomicWrite(drafts, name, markdown(data, body)));
  }
  if (command === 'edit') {
    const name = fileName(arg);
    const draft = await safePath(drafts, name);
    const input = flags[0];
    const isDraft = await exists(draft);
    const previousFile = await regularFile(isDraft ? drafts : reviewDir, name);
    const previousText = await read(previousFile);
    const previous = parseReview(previousText);
    const changes = input ? JSON.parse(await read(await regularFile(workspace, input))) : {};
    const {data, body} = await writeReview({body: previous.body, ...changes}, previous.data);
    if (!isDraft) await atomicWrite(checks, `edit-${data.id}.sha256`, hash(previousText), true);
    return console.log(await atomicWrite(drafts, name, markdown(data, body), isDraft));
  }
  if (command === 'promote') return console.log(await promote(arg, approved));
  if (command === 'translate' || command === 'promote-translation') {
    const language = flags[0];
    const reviewId = id.parse(arg);
    const name = fileName(reviewId);
    if (!locales.some(locale => locale === language)) throw new Error('Unknown translation language');
    const published = await exists(await safePath(reviewDir, name));
    const draft = await exists(await safePath(drafts, name));
    if (!published && !draft) throw new Error('Review not found');
    const original = parseReview(await read(await regularFile(published ? reviewDir : drafts, name)));
    if (original.data.language === language) throw new Error('Choose a different language from the original');
    const filename = `${reviewId}.${language}.md`;
    if (command === 'translate') {
      const body = await read(await regularFile(workspace, flags[1]));
      const option = (name: string) => {
        const prefix = `--${name}=`;
        return flags.slice(2).find(flag => flag.startsWith(prefix))?.slice(prefix.length);
      };
      const data = translationSchema.parse({reviewId, language, title: option('title'), excerpt: option('excerpt'), draft: true});
      return console.log(await atomicWrite(translations, filename, markdown(data, body)));
    }
    if (!published) throw new Error('Promote the parent review first');
    const input = await regularFile(translations, filename);
    const {data, body} = parseTranslation(await read(input));
    if (data.reviewId !== reviewId || data.language !== language || !data.draft) throw new Error('Invalid translation draft');
    if (!approved) return console.log({translation: filename, dryRun: true});
    await atomicWrite(translationDir, filename, markdown({...data, draft: false}, body));
    await backup(input);
    return console.log(await unlink(input));
  }
  if (command === 'delete') {
    const name = fileName(arg);
    const directory = flags.includes('--published') ? reviewDir : drafts;
    const file = await regularFile(directory, name);
    const related = (await listFiles(directory === reviewDir ? translationDir : translations))
      .filter(path => locales.some(language => basename(path) === `${arg}.${language}.md`));
    const targets = [...related, file];
    if (!approved) return console.log({dryRun:true, files: targets.map(path => path.slice(root.length + 1))});
    for (const target of targets) await backup(target);
    for (const target of targets) await unlink(target);
    return console.log(`Removed ${targets.length} files. Private backups are in workspace/backups/.`);
  }
  throw new Error('Use init, validate, add <workspace JSON>, edit <id> [workspace JSON], translate <id> <lang> <workspace text> [--title=...] [--excerpt=...], promote <id>, promote-translation <id> <lang>, or delete <id> [--published]. Promotion and deletion are dry runs unless you pass --approved.');
}

if (process.argv[1] === import.meta.filename) main().catch(error => {console.error(error.message); process.exitCode = 1;});
