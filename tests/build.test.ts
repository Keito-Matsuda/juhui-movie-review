import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createTestFixture } from '../scripts/test-fixture.ts';

test('root and project builds include 125 synthetic reviews, localize routes and exclude private drafts', async () => {
  const {fixture, astro, run, cleanup, publicReviewCount} = await createTestFixture();
  const html = (path: string) => readFile(resolve(fixture, 'dist', path), 'utf8');
  try {
    const git = (args: string[]) => execFileSync('git', args, {cwd:fixture});
    git(['init', '--quiet']);
    git(['add', 'src']);
    const astroReview = resolve(fixture,'src/content/reviews/synthetic-001.md');
    await writeFile(astroReview,
      (await readFile(astroReview,'utf8')) + '\n<div>UNTRUSTED_HTML_PLACEHOLDER</div>\n\n![A remote image](https://example.invalid/remote.png)\n');
    for (const base of ['', '/unrelated-repo']) {
      const env = {...process.env, PAGES_BASE_PATH:base, PAGES_SITE_URL:'https://example.github.io'};
      run([astro,'build'],env);
      assert.match(run(['scripts/check-dist.ts'],env), /Verified \d+ public files/);
      assert.ok((await html('index.html')).includes(`content="0; url=${base}/ko/reviews/"`));
      const sampleTitles = {ko:'푸른 시간', ja:'青の時間', en:'Blue Hour', es:'La hora azul'};
      const sampleExcerpts = {ko:'해가 지고 도시가', ja:'日が沈み、街が', en:'A film about the brief moment', es:'Una película sobre ese breve instante'};
      for (const locale of ['ko','ja','en','es'] as const) {
        const archive = await html(`${locale}/reviews/index.html`);
        assert.match(archive,new RegExp(`<html lang="${locale}"`));
        assert.equal([...archive.matchAll(/data-review(?:\s|>)/g)].length, publicReviewCount);
        assert.match(archive,/data-page-size="12"/);
        assert.doesNotMatch(archive,/Private journal marker|local-only|workspace/);
        assert.doesNotMatch(archive,/data-watched|name="watchedYear"|value="watched"|<time\b/);
        assert.ok(archive.includes(`>${sampleTitles[locale]}</a>`));
        assert.ok(archive.includes(sampleExcerpts[locale]));
        const entry = await html(`${locale}/index.html`);
        assert.ok(entry.includes(`content="0; url=${base}/${locale}/reviews/"`));
        await assert.rejects(html(`${locale}/about/index.html`), {code:'ENOENT'});
        if (locale === 'ko') {
          assert.match(archive, />야간열차<\/a>/);
          assert.match(archive, /동트기 전 차창 밖 풍경/);
          assert.doesNotMatch(archive, /夜明け前の車窓/);
          assert.match(archive, />타이타닉<\/a>/);
          assert.match(archive, />겨울왕국<\/a>/);
        }
        const popular = ['titanic', 'jurassic-park', 'harry-potter-sorcerers-stone', 'avatar', 'frozen'];
        for (const id of popular) {
          const detail = await html(`${locale}/reviews/${id}/index.html`);
          assert.deepEqual([...detail.matchAll(/<section lang="(ko|ja|en|es)" class="prose">/g)].map(match => match[1]), [locale]);
          assert.ok(detail.includes(`<h1 lang="${locale}">`));
          assert.doesNotMatch(detail, /<select\b/);
          assert.match(detail, /<img [^>]*src="[^"]*\/_astro\/poster\.[^"]+\.webp"/);
          assert.doesNotMatch(detail, /\bsrcset=/);
          assert.match(detail, /class="artwork poster"/);
          assert.equal([...detail.matchAll(/<time\b/g)].length, 1);
          assert.doesNotMatch(archive + detail, /<img [^>]*src="https:\/\//);
          assert.doesNotMatch(detail, /class="official-link"/);
        }
        for (const id of ['blue-hour','after-rain','daylight','far-shore','midnight-train','moss-cabin','red-curtain']) {
          const detail = await html(`${locale}/reviews/${id}/index.html`);
          assert.ok(detail.includes(`<section lang="${locale}" class="prose">`), `${locale}/${id} should display its translation`);
          assert.ok(detail.includes(`<h1 lang="${locale}">`), `${locale}/${id} should display its localized title`);
        }
      }
      assert.match(await html('en/reviews/blue-hour/index.html'), /The film takes its time/);
      assert.match(await html('es/reviews/synthetic-001/index.html'), /Se muestra el texto original/);
      const review = await html('en/reviews/synthetic-001/index.html');
      assert.doesNotMatch(review, /UNTRUSTED_HTML_PLACEHOLDER|example\.invalid\/remote\.png/);
      await assert.rejects(html('en/reviews/local-only/index.html'), {code:'ENOENT'});
      await assert.rejects(html('ja/review-template/local-only/index.html'), {code:'ENOENT'});
      await assert.rejects(html('ja/review-template/titanic/index.html'), {code:'ENOENT'});
      await assert.rejects(html('private-art/movies/local-only/poster.webp'), {code:'ENOENT'});
    }
    git(['add', '-f', 'workspace/drafts/local-only.md']);
    assert.throws(() => run(['scripts/check-dist.ts'], {...process.env, PAGES_BASE_PATH:'/unrelated-repo'}),
      /Private path is tracked: workspace/);
    await writeFile(resolve(fixture,'src/assets/images/unused.webp'), 'Unused fixture');
    assert.throws(() => run(['scripts/content.ts','validate','--public-images']), /Unused public artwork/);
  } finally { await cleanup(); }
});

test('review operations preserve a stable URL, preview deletion and retain backup copies', async () => {
  const {fixture, run, cleanup, publicReviewCount} = await createTestFixture(0);
  try {
    const json = resolve(fixture,'workspace/temporary/edit.json');
    await writeFile(json,JSON.stringify({title:'Changed title',rating:0}));
    assert.match(run(['scripts/content.ts','edit','blue-hour','temporary/edit.json']),/blue-hour\.md/);
    assert.match(run(['scripts/content.ts','promote','blue-hour']),/dryRun: true/);
    assert.match(run(['scripts/content.ts','promote','blue-hour','--approved']),/blue-hour\.md/);
    assert.match(await readFile(resolve(fixture,'src/content/reviews/blue-hour.md'),'utf8'),/Changed title/);
    assert.match(run(['scripts/content.ts','promote','local-only','--approved']),/local-only\.md/);
    assert.equal(run(['scripts/content.ts','validate']).trim(),`Validated ${publicReviewCount + 1} public reviews.`);
    assert.match(run(['scripts/content.ts','delete','local-only','--published']),/dryRun: true/);
    assert.match(run(['scripts/content.ts','delete','local-only','--published','--approved']),/Removed 1 files/);
    assert.equal(run(['scripts/content.ts','validate']).trim(),`Validated ${publicReviewCount} public reviews.`);
  } finally {await cleanup();}
});
