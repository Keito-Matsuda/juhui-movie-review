import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { exists, listFiles, root } from './storage.ts';

const forbidden = /(?:^|\/)(?:workspace|private-art|\.git|\.env(?:\.[^/]*)?)(?:\/|$)/i;
const credentials = /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|\b(?:ghp_|github_pat_|ntn_|sk-proj-|sk-ant-)[\w-]{18,}\b|(?:X-Amz-Signature|X-Goog-Signature)=/i;
export async function checkDist(basePath = '/') {
  const dist = resolve(root, 'dist');
  const prefix = basePath.replace(/^\/*|\/*$/g, '');
  const base = prefix ? `/${prefix}/` : '/';
  const files = await listFiles(dist);
  if (!files.length) throw new Error('The public build is empty');
  const paths = new Set(files.map(file => file.slice(dist.length + 1)));
  const failures = [];
  for (const path of paths) {
    if (forbidden.test(path) || !/\.(html|css|js|webp)$/.test(path)) failures.push(`Unexpected output file: ${path}`);
    if (!/\.(html|css|js)$/.test(path)) continue;
    const source = await readFile(resolve(dist,path), 'utf8');
    if (credentials.test(source)) failures.push(`Potential credential: ${path}`);
    if (!path.endsWith('.html')) continue;
    const links = [...source.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(match => match[1]);
    for (const set of source.matchAll(/\bsrcset="([^"]+)"/g)) {
      for (const part of set[1].split(',')) links.push(part.trim().split(/\s+/)[0]);
    }
    const refresh = source.match(/content="0; url=([^"]+)"/);
    if (refresh) links.push(refresh[1]);
    for (const href of links.filter(url => url.startsWith('/') && !url.startsWith('//'))) {
      const pathname = new URL(href, 'https://example.invalid/').pathname;
      if (!pathname.startsWith(base)) { failures.push(`Wrong build base in ${path}: ${pathname}`); continue; }
      const relative = decodeURIComponent(pathname.slice(base.length));
      if (forbidden.test(relative) || !paths.has(!relative || relative.endsWith('/') ? relative + 'index.html' : relative)) {
        failures.push(`Broken local path in ${path}: ${pathname}`);
      }
    }
  }
  if (failures.length) throw new Error(failures.slice(0,20).join('\n'));
  console.log(`Verified ${paths.size} public files with base ${base}`);
}

async function checkIndex() {
  const {execFileSync} = await import('node:child_process');
  const git = (args: string[]) => execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore','pipe','pipe']});
  if (!await exists(resolve(root,'.git'))) return;
  for (const path of git(['ls-files', '-z']).split('\0').filter(Boolean)) {
    if (path !== 'src/pages/private-art/[...file].ts' && forbidden.test(path)) {
      throw new Error(`Private path is tracked: ${path}`);
    }
  }
  for (const path of git(['ls-files', '-z', 'src/']).split('\0').filter(path => /\.(md|ts|astro|mjs|css)$/.test(path))) {
    if (credentials.test(git(['show', `:${path}`]))) throw new Error(`Review staged file for a possible secret: ${path}`);
  }
}
if (process.argv[1] === import.meta.filename) {
  (async () => {await checkDist(process.env.PAGES_BASE_PATH);await checkIndex();})()
    .catch(error => {console.error(error.message); process.exitCode = 1;});
}
