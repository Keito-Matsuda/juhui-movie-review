import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { root } from './storage.ts';
import { markdown, parseReview } from './markdown.ts';

export async function createTestFixture(count = 125) {
  const fixture = await mkdtemp(resolve(tmpdir(),'juhui-test-'));
  const astro = resolve(root, 'node_modules/.bin/astro');
  const run = (args: string[], env = process.env) =>
    execFileSync(process.execPath,args,{cwd:fixture,env:{...env,ASTRO_TELEMETRY_DISABLED:'1'},encoding:'utf8',maxBuffer:5_000_000});
  const cleanup = () => rm(fixture,{recursive:true,force:true});
  try {
    for (const path of ['src','scripts','package.json','astro.config.mjs','tsconfig.json']) {
      await cp(resolve(root,path),resolve(fixture,path),{recursive:true});
    }
    const fictional = resolve(root, 'tests/fixtures/fictional');
    for (const subfolder of ['reviews', 'translations']) {
      await cp(resolve(fictional, subfolder), resolve(fixture, 'src/content', subfolder), {recursive: true});
    }
    const fixtureReviews = resolve(fictional, 'reviews');
    for (const file of await readdir(fixtureReviews)) {
      const {data} = parseReview(await readFile(resolve(fixtureReviews, file), 'utf8'));
      if (!data.poster) continue;
      const output = resolve(fixture, 'src/assets/images', data.poster);
      await mkdir(dirname(output), {recursive: true});
      await sharp({create:{width:48,height:72,channels:3,background:'#344559'}}).webp().toFile(output);
    }
    await symlink(resolve(root,'node_modules'), resolve(fixture,'node_modules'),'dir');
    run(['scripts/content.ts','init']);
    for (let index = 1; index <= count; index++) {
      const id = `synthetic-${String(index).padStart(3,'0')}`;
      await writeFile(resolve(fixture,'src/content/reviews',id+'.md'), markdown({
        id, title: `Synthetic film ${index}`, language:'en', publishedDate:'2026-10-21',
        releaseYear: 2010 + index % 2, genres:[index % 2 ? 'drama' : 'mystery'], rating:index % 6,
      }, 'Generated review for testing.'));
    }
    await writeFile(resolve(fixture,'workspace/drafts/local-only.md'),markdown({
      id:'local-only',title:'Private journal marker',language:'en',publishedDate:'2026-12-04',
      draft:true,poster:'movies/local-only/poster.webp',genres:['science-fiction'],watchedDate:'2026-12-03',rating:4.5,
      directors:['架空の監督'],directorNames:{nativeLanguage:'ja',english:['Sample Director']},
    }, 'Never include this marker in a public build.'));
    await writeFile(resolve(fixture,'workspace/temporary/local-only.ja.md'), '非公開の翻訳テスト。');
    run(['scripts/content.ts','translate','local-only','ja','temporary/local-only.ja.md']);
    const assetDir = resolve(fixture,'workspace/images/movies/local-only');
    await mkdir(assetDir,{recursive:true});
    await sharp({create:{width:24,height:32,channels:3,background:'#a37767'}}).webp().toFile(resolve(assetDir,'poster.webp'));
    const publicReviewCount = (await readdir(resolve(fixture,'src/content/reviews'))).filter(file => file.endsWith('.md')).length;
    return {fixture, astro, run, cleanup, publicReviewCount};
  } catch (error) { await cleanup(); throw error; }
}
