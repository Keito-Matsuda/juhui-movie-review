import { constants } from 'node:fs';
import { access, link, lstat, mkdir, readFile, readdir, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, dirname, sep } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const root = resolve(import.meta.dirname, '..');
export const workspace = resolve(root, 'workspace');
export const reviewDir = resolve(root, 'src/content/reviews');
export const translationDir = resolve(root, 'src/content/translations');
export const artworkDir = resolve(root, 'src/assets/images');

export async function exists(path: string) {
  try { await access(path, constants.F_OK); return true; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}

export async function safePath(base: string, input: string) {
  if (input.includes('\0') || input.includes('\\')) throw new Error('Invalid file path');
  const target = resolve(base, input);
  const fromRoot = relative(root, target);
  const fromBase = relative(base, target);
  if ([fromRoot, fromBase].some(path => isAbsolute(path) || path === '..' || path.startsWith('..' + sep))) {
    throw new Error('File path is outside its allowed directory');
  }
  let current = root;
  for (const part of fromRoot.split(sep).filter(Boolean)) {
    current = resolve(current, part);
    try {
      if ((await lstat(current)).isSymbolicLink()) throw new Error('Symbolic links are unsupported for project data');
    } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') break; throw error; }
  }
  return target;
}

export async function regularFile(base: string, input: string) {
  const path = await safePath(base, input);
  if (!(await lstat(path)).isFile() || await realpath(path) !== path) throw new Error('Expected a regular file');
  return path;
}

export async function listFiles(base: string): Promise<string[]> {
  await safePath(base, '.');
  if (!await exists(base)) return [];
  const files: string[] = [];
  for (const item of await readdir(base, {withFileTypes: true})) {
    const path = resolve(base, item.name);
    if (item.isSymbolicLink()) throw new Error(`Unexpected symbolic link: ${item.name}`);
    if (item.isDirectory()) files.push(...await listFiles(path));
    if (item.isFile()) files.push(path);
  }
  return files.sort();
}

export async function atomicWrite(base: string, path: string, data: string | Buffer, replace = false) {
  const target = await safePath(base, path);
  await mkdir(dirname(target), {recursive: true});
  const temporary = resolve(dirname(target), `.${randomUUID()}.tmp`);
  await writeFile(temporary, data, {mode: 0o644, flag: 'wx'});
  try {
    if (replace) await rename(temporary, target);
    else await link(temporary, target);
  } finally {
    await unlink(temporary).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    });
  }
  return target;
}

export async function readLimited(path: string, maximum = 5_000_000) {
  if ((await lstat(path)).size > maximum) throw new Error('File is too large');
  return readFile(path);
}

export function hash(data: string | Buffer) {
  return createHash('sha256').update(data).digest('hex');
}

export async function initWorkspace() {
  for (const directory of ['imports', 'original-images', 'drafts', 'translations', 'images', 'migration-reports', 'checkpoints', 'temporary', 'backups']) {
    await mkdir(await safePath(workspace, directory), {recursive: true});
  }
}
