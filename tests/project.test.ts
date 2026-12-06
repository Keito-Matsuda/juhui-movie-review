import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { reviewSchema } from '../src/lib/schema.ts';
import { filterReviews } from '../src/lib/search.ts';
import { csvRows, exportPath, readZip } from '../scripts/import-export.ts';
import { importReviews } from '../scripts/import.ts';
import { parseReview } from '../scripts/markdown.ts';
import { prepareImage } from '../scripts/images.ts';
import { atomicWrite, exists, initWorkspace, root, safePath, workspace } from '../scripts/storage.ts';
import { validateContent, writeReview } from '../scripts/content.ts';

test('review fields validate and retain stable identity and optional rating', async () => {
  const {data} = await writeReview({title: '映画', body: '感想。', language: 'ja'});
  assert.equal(data.draft, true);
  assert.equal(data.rating, undefined);
  const edit = await writeReview({title: '새 제목', body: '감상.', rating: 0}, data);
  assert.equal(edit.data.id, data.id);
  assert.equal(edit.data.rating, 0);
  for (const rating of [-1, 6, 4.7]) assert.equal(reviewSchema.safeParse({...data, rating}).success, false);
  assert.ok(await validateContent() >= 0);
});

test('archive filters and sorts the full results in all supported alphabets', () => {
  const dataset = [
    {title:'La Cámara', genre:'drama', rating:'4', year:'2020', watched:'2026-12-02', published:'2026-12-03'},
    {title:'カメラ', genre:'mystery', rating:'0', year:'2010', watched:'2025-10-03', published:'2026-12-04'},
    {title:'카메라', genre:'drama', rating:'5', year:'2020', watched:'2026-11-18', published:'2026-12-03'},
  ];
  assert.equal(filterReviews(dataset, {search:'camara'})[0], dataset[0]);
  assert.equal(filterReviews(dataset, {search:'카메라'})[0], dataset[2]);
  assert.equal(filterReviews(dataset, {rating:'0', search:'カメラ'})[0], dataset[1]);
  assert.deepEqual(filterReviews(dataset, {genre:'drama', year:'2020', watchedYear:'2026', sort:'rating'}), [dataset[2],dataset[0]]);
  assert.deepEqual(filterReviews(dataset, {sort:'watched'}), [dataset[0],dataset[2],dataset[1]]);
  assert.equal(filterReviews(dataset, {search:'empty'}).length, 0);
});

test('CSV parses escapes, quoted commas, Unicode and multiline bodies', () => {
  assert.deepEqual(csvRows('\uFEFFTitle,Review\r\n映画,"one, two\n""three"""\r\n'), [{Title:'映画',Review:'one, two\n"three"'}]);
  assert.throws(() => csvRows('Title,Review\nX,"unfinished'));
  assert.throws(() => exportPath('%2e%2e%2fsecret'));
});

test('Notion samples, mapped export ZIP, resume, deduplication and metadata validation', async () => {
  await initWorkspace();
  const fixture = await mkdtemp(resolve(workspace,'temporary','fixture-'));
  const alias = fixture.slice(workspace.length + 1);
  const file = (name: string) => resolve(fixture, name);
  const token = fixture.split('/').at(-1);
  const entry = (index: number) => ({
    sourceId: `${token}-${index}`,
    fields: { Movie: `Año ${index}`, Language: index % 2 === 0 ? 'es' : 'ko', Score: index === 2 ? 'bad' : 4.5 },
    body: index === 3 ? undefined : '## A scene\n\n- Note\n\n> Quote',
  });
  const records = Array.from({length: 125}, (_, i) => entry(i));
  const mapping = `${alias}/columns.json`;
  await writeFile(file('columns.json'), JSON.stringify({title:'Movie',rating:'Score',language:'Language'}));
  await writeFile(file('data.json'), JSON.stringify(records));
  const drafts = new Set<string>();
  try {
    const initial = await importReviews(`${alias}/data.json`, {mapping, limit: 5, dryRun: true});
    assert.equal(initial.converted, 4);
    assert.equal(initial.failed, 1);
    assert.equal(initial.next, 5);
    assert.equal(await exists(resolve(workspace,'drafts', initial.rows[0].id + '.md')), false);
    const sample = await importReviews(`${alias}/data.json`, {mapping,limit:5});
    const remaining = await importReviews(`${alias}/data.json`, {mapping,start:sample.next!,limit:120});
    for (const row of [...sample.rows,...remaining.rows]) if (row.status === 'private draft') drafts.add(row.id);
    assert.equal(sample.converted + remaining.converted,124);
    const retry = await importReviews(`${alias}/data.json`, {mapping,limit:5});
    assert.equal(retry.duplicate,4);
    records[0].body = 'Changed source';
    await writeFile(file('data.json'), JSON.stringify(records));
    const changed = await importReviews(`${alias}/data.json`, {mapping,limit:1});
    assert.equal(changed.rows[0].status, 'comparison required');
    const first = await readFile(resolve(workspace,'drafts', sample.rows[0].id + '.md'),'utf8');
    assert.equal(parseReview(first).body, records[1].body);

    await writeFile(file('Catalog.csv'), `Title,Rating\n${token},4.5\n`);
    await writeFile(file(`${token}.md`), `# ${token}\n\nA short review, with a local image.\n\n![Sample image](still.png)\n`);
    const png = await sharp({create:{width:16,height:24,channels:3,background:'#875851'}}).png().toBuffer();
    await writeFile(file('still.png'), png);
    if (process.platform !== 'win32') {
      try { execFileSync('zip', ['-q','export.zip','Catalog.csv',`${token}.md`,'still.png'], {cwd: fixture}); }
      catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return; throw error; }
      assert.equal((await readZip(file('export.zip'))).length, 3);
      const exported = await importReviews(`${alias}/export.zip`, {language:'en'});
      assert.equal(exported.converted,1);
      assert.equal(exported.imagesAvailable,1);
      assert.equal(exported.imagesMissing,0);
      drafts.add(exported.rows[0].id);
      const draft = await readFile(resolve(workspace,'drafts', exported.rows[0].id + '.md'),'utf8');
      assert.deepEqual(parseReview(draft).data.gallery, []);
      assert.match(exported.rows[0].notes.join(' '), /retained in the source export/);
      await rm(resolve(workspace, 'images', 'movies', exported.rows[0].id), {recursive:true,force:true});
    }
  } finally {
    for (const id of drafts) await rm(resolve(workspace,'drafts', id + '.md'), {force:true});
    await rm(fixture,{recursive:true,force:true});
  }
});

test('image preparation strips EXIF and does not replace another file', async () => {
  await initWorkspace();
  const dir = await mkdtemp(resolve(workspace,'temporary','image-'));
  const owner = dir.split('/').at(-1)!.toLowerCase().replace(/[^a-z0-9-]/g, 'x');
  const file = resolve(dir,'test.jpg');
  try {
    const fixture = sharp({create:{width:700,height:850,channels:3,background:'#433333'}});
    await fixture.withExif({IFD0:{Artist:'test fixture'}}).jpeg().toFile(file);
    await assert.rejects(prepareImage(file,'poster',owner,undefined,true), /full official poster/);
    const result = await prepareImage(file,'poster',owner);
    assert.equal(result.duplicate,false);
    const processed = await sharp(resolve(workspace,'images',result.reference)).metadata();
    assert.equal(processed.format,'webp');
    assert.equal(processed.exif,undefined);
    assert.equal(processed.width,600);
    assert.equal(processed.height,Math.round(850 * 600 / 700));
    assert.equal((await prepareImage(file,'poster',owner)).duplicate,true);
    assert.equal(result.original, undefined);
    await writeFile(resolve(dir,'fake.png'),'not an image');
    await assert.rejects(prepareImage(resolve(dir,'fake.png'),'poster',owner), /Unsupported image/);
  } finally {
    await rm(resolve(workspace, 'images', 'movies', owner),{recursive:true,force:true});
    await rm(dir,{recursive:true,force:true});
  }
});

test('private storage rejects traversal and symbolic links', async () => {
  await assert.rejects(safePath(workspace,'../src'), /outside/);
  await initWorkspace();
  const directory = await mkdtemp(resolve(workspace, 'temporary','path-'));
  try {
    await symlink(resolve(root,'src'),resolve(directory,'external'));
    await assert.rejects(safePath(workspace, resolve(directory,'external','test.md')), /Symbolic links/);
    assert.ok(await atomicWrite(workspace,resolve(directory,'new.json'),'{}'));
    await assert.rejects(atomicWrite(workspace,resolve(directory,'new.json'),'abc'), {code: 'EEXIST'});
  } finally { await rm(directory,{recursive:true,force:true}); }
});
