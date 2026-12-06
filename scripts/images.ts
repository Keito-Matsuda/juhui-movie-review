import { basename, resolve } from 'node:path';
import sharp from 'sharp';
import { images } from '../src/config/images.ts';
import { id } from '../src/lib/schema.ts';
import { artworkDir, atomicWrite, hash, listFiles, readLimited, regularFile, workspace } from './storage.ts';

const originalDir = resolve(workspace, 'original-images');
const processedDir = resolve(workspace, 'images');
type Kind = Exclude<keyof typeof images, 'quality'>;
const kinds = ['poster', 'cover', 'gallery', 'profile'];

export async function prepareImage(file: string, kind: Kind, owner: string, name?: string, crop = false) {
  id.parse(owner);
  if (name) id.parse(name);
  if (!kinds.includes(kind)) throw new Error('Choose poster, cover, gallery or profile');
  if (crop && kind === 'poster') throw new Error('Keep the full official poster. Omit --crop.');
  const source = await regularFile(workspace, file);
  const bytes = await readLimited(source, 30_000_000);
  const image = sharp(bytes, {limitInputPixels: 45_000_000, failOn: 'warning'});
  const meta = await image.metadata().catch(() => { throw new Error('Unsupported image. For HEIC, export as JPEG or PNG in macOS Preview and try again.'); });
  if (!['jpeg', 'png', 'webp'].includes(meta.format ?? '') || (meta.pages ?? 1) !== 1) {
    throw new Error('Use a single JPEG, PNG or WebP image. Export HEIC as JPEG or PNG in macOS Preview.');
  }
  const dimensions = images[kind];
  let size: {width: number; height?: number} = {width: dimensions.width};
  if (crop && 'height' in dimensions) {
    const rotated = [5, 6, 7, 8].includes(meta.orientation ?? 1);
    const sourceWidth = (rotated ? meta.height : meta.width) ?? dimensions.width;
    const sourceHeight = (rotated ? meta.width : meta.height) ?? dimensions.height;
    const ratio = dimensions.width / dimensions.height;
    const height = Math.min(dimensions.height, sourceHeight, Math.floor(sourceWidth / ratio));
    const unit = 9;
    if (height < unit) throw new Error('The image is too small to crop to the requested ratio');
    size = {width: Math.round(Math.floor(height / unit) * unit * ratio), height: Math.floor(height / unit) * unit};
  }
  const processed = await image.rotate().resize({...size, fit: crop ? 'cover' : 'inside', withoutEnlargement: true}).webp({quality: images.quality}).toBuffer();
  const original = kind === 'poster' ? undefined : `${hash(bytes)}.${meta.format}`;
  if (original) {
    await atomicWrite(originalDir, original, bytes).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    });
  }
  const imageName = name ?? (kind === 'gallery' ? hash(processed).slice(0, 12) : kind);
  const reference = kind === 'profile' ? `profile/${owner}/${imageName}.webp`
    : `movies/${owner}/${kind === 'gallery' ? 'gallery/' : ''}${imageName}.webp`;
  let duplicate = false;
  await atomicWrite(processedDir, reference, processed).catch(async error => {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    const existing = await readLimited(await regularFile(processedDir, reference), 30_000_000);
    if (!existing.equals(processed)) throw new Error('An image already uses this name. Pick a different filename.');
    duplicate = true;
  });
  return { reference, original, duplicate };
}

async function main() {
  const [command, source, kind, owner, ...options] = process.argv.slice(2);
  if (command === 'prepare') {
    const name = options.find(value => !value.startsWith('--'));
    return console.log(await prepareImage(source, kind as Kind, owner, name, options.includes('--crop')));
  }
  if (command === 'promote-profile') {
    if (!/^profile\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(source ?? '')) throw new Error('Expected a prepared profile image reference');
    const input = await regularFile(processedDir, source);
    if (kind !== '--approved') return console.log({profile: source, dryRun: true});
    return console.log(await atomicWrite(artworkDir, source, await readLimited(input, 30_000_000)));
  }
  if (command === 'duplicates') {
    const byHash = new Map<string, string[]>();
    for (const file of await listFiles(processedDir)) {
      const key = hash(await readLimited(file, 30_000_000));
      byHash.set(key, [...(byHash.get(key) ?? []), file.slice(processedDir.length + 1)]);
    }
    return console.log(JSON.stringify([...byHash.values()].filter(files => files.length > 1), null, 2));
  }
  if (command === 'validate') {
    for (const file of await listFiles(processedDir)) {
      const info = await sharp(file).metadata();
      if (info.format !== 'webp' || info.exif || info.iptc || info.xmp) throw new Error(`Invalid processed image: ${basename(file)}`);
    }
    return console.log('Private images validated.');
  }
  throw new Error('Use prepare <workspace file> <poster|cover|gallery|profile> <owner-id> [name] [--crop], duplicates, validate, or promote-profile <reference> [--approved].');
}
if (process.argv[1] === import.meta.filename) main().catch(error => {console.error(error.message); process.exitCode = 1;});
