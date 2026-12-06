import { basename, posix } from 'node:path';
import yauzl from 'yauzl';
import { listFiles, readLimited, regularFile, workspace } from './storage.ts';

export type ExportFile = { name: string; data: Buffer };
const sizeLimit = 80_000_000;
const allowed = /\.(md|csv|png|jpe?g|webp)$/i;

export function exportPath(name: string) {
  const decoded = decodeURIComponent(name);
  const path = posix.normalize(decoded);
  if (decoded.includes('\\') || decoded.includes('\0') || /^[a-z]+:/i.test(decoded) || posix.isAbsolute(path)
    || path === '..' || path.startsWith('../')) throw new Error('Export references a file outside its directory');
  return path;
}

export async function readZip(file: string) {
  await readLimited(file, sizeLimit);
  const zip = await new Promise<yauzl.ZipFile>((resolveZip, reject) => {
    yauzl.open(file, {lazyEntries: true, validateEntrySizes: true, strictFileNames: true}, (error, value) => {
      if (error) reject(error);
      else resolveZip(value);
    });
  });
  return new Promise<ExportFile[]>((finish, reject) => {
    const files: ExportFile[] = [];
    const seen = new Set<string>();
    let total = 0;
    let count = 0;
    const fail = (error: Error) => { zip.close(); reject(error); };
    zip.on('error', fail);
    zip.on('end', () => finish(files));
    zip.on('entry', (entry: yauzl.Entry) => {
      try {
        const path = exportPath(entry.fileName);
        if (++count > 5000) throw new Error('Export contains too many entries');
        if (!allowed.test(path) || path.startsWith('__MACOSX/')) return zip.readEntry();
        if (seen.has(path)) throw new Error('Export contains a duplicate filename');
        seen.add(path);
        if (((entry.externalFileAttributes >>> 16) & 0o170000) === 0o120000) throw new Error('ZIP symbolic links are unsupported');
        total += entry.uncompressedSize;
        if (total > sizeLimit || entry.uncompressedSize > 30_000_000) throw new Error('Export files exceed the size limit');
        zip.openReadStream(entry, (error, stream) => {
          if (error) return fail(error);
          const chunks: Buffer[] = [];
          stream.on('error', fail);
          stream.on('data', chunk => chunks.push(chunk));
          stream.on('end', () => {
            files.push({name: path, data: Buffer.concat(chunks)});
            zip.readEntry();
          });
        });
      } catch (error) { fail(error as Error); }
    });
    zip.readEntry();
  });
}

export async function exportFiles(target: string, directory: boolean): Promise<ExportFile[]> {
  if (!directory) {
    const file = await regularFile(workspace, target);
    if (/\.zip$/i.test(file)) return readZip(file);
    return [{name: basename(file), data: await readLimited(file)}];
  }
  const matches = (await listFiles(target)).filter(file => allowed.test(file));
  if (matches.length > 5000) throw new Error('Export contains too many files');
  const out: ExportFile[] = [];
  let size = 0;
  for (const path of matches) {
    const data = await readLimited(await regularFile(workspace, path), 30_000_000);
    size += data.length;
    if (size > sizeLimit) throw new Error('Export files exceed the size limit');
    out.push({name: path.slice(target.length + 1), data});
  }
  return out;
}

export function resolveMedia(files: Map<string, Buffer>, document: string, value: string) {
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith('/')) return;
  try {
    // Resolve links within the archive, never on the filesystem.
    const path = exportPath(posix.join(posix.dirname(document), value));
    return files.get(path);
  } catch { return; }
}

export function csvRows(input: string): Record<string, string>[] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  let afterQuote = false;
  for (let index = 0; index < text.length; index++) {
    const current = text[index];
    if (quoted) {
      if (current === '"' && text[index + 1] === '"') { cell += '"'; index++; }
      else if (current === '"') { quoted = false; afterQuote = true; }
      else cell += current;
      continue;
    }
    if (current === ',' || current === '\r' || current === '\n') {
      rows.at(-1)!.push(cell);
      cell = '';
      afterQuote = false;
      if (current !== ',') {
        if (current === '\r' && text[index + 1] === '\n') index++;
        rows.push([]);
      }
    } else if (current === '"' && !cell && !afterQuote) quoted = true;
    else {
      if (current === '"' || afterQuote) throw new Error('Malformed CSV quoting');
      cell += current;
    }
  }
  if (quoted) throw new Error('Unterminated CSV field');
  if (cell || afterQuote || rows.at(-1)!.length) rows.at(-1)!.push(cell);
  const columns = rows.shift()?.map(name => name.trim()) ?? [];
  if (!columns.length || columns.some(column => !column) || new Set(columns).size !== columns.length) throw new Error('CSV must have unique non-empty column names');
  return rows.filter(row => row.some(cell => cell.trim())).map(row => {
    if (row.length !== columns.length) throw new Error('CSV row does not match its column count');
    return Object.fromEntries(columns.map((column, index) => [column, row[index]]));
  });
}

export const pageId = (name: string) => /(?:^|[ -])([a-f0-9]{32})$/i.exec(name)?.[1]?.toLowerCase();
export const titleFromFile = (name: string) => {
  const title = basename(name, '.md');
  const id = pageId(title);
  return id ? title.slice(0, -id.length).trimEnd() : title;
};

export function markdownProperties(value: string, isProperty: (name: string) => boolean) {
  const lines = value.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  const title = lines[0]?.startsWith('# ') ? lines.shift()!.slice(2).trim() : undefined;
  while (lines[0] === '') lines.shift();
  const properties: Record<string, string> = {};
  while (/^[^#>\s][^:]*: /.test(lines[0] ?? '') && isProperty(lines[0].split(': ', 1)[0])) {
    const line = lines.shift()!;
    const separator = line.indexOf(': ');
    properties[line.slice(0, separator)] = line.slice(separator + 2);
  }
  return {title, properties, body: lines.join('\n').trim()};
}
