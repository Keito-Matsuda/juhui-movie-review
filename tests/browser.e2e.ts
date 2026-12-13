import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium, type Browser } from 'playwright';
import { createTestFixture } from '../scripts/test-fixture.ts';
import { markdown } from '../scripts/markdown.ts';

let project: Awaited<ReturnType<typeof createTestFixture>>;
let browser: Browser;
const servers: ChildProcess[] = [];

const run = (args: string[], env = process.env) => project.run(args,env);
const base = '/another-diary/';
const env = {...process.env, PAGES_BASE_PATH:base, PAGES_SITE_URL:'https://example.github.io', ASTRO_TELEMETRY_DISABLED:'1'};

async function start(command: string, versionEnv: NodeJS.ProcessEnv, options: string[] = []) {
  const port = await new Promise<number>((resolvePort, reject) => {
    const socket = createServer().once('error', reject).listen(0,'127.0.0.1', () => {
      const address = socket.address();
      assert.ok(address && typeof address !== 'string');
      socket.close(() => resolvePort(address.port));
    });
  });
  const child = spawn(process.execPath,[project.astro,command,'--host','127.0.0.1','--port',String(port),...options],
    {cwd:project.fixture,env:versionEnv,stdio:['ignore','pipe','pipe']});
  servers.push(child);
  let logs='';
  child.stdout?.on('data', data => {logs += data;});
  child.stderr?.on('data', data => {logs += data;});
  const origin = `http://127.0.0.1:${port}`;
  for (let count = 0; count < 80 && child.exitCode === null; count++) {
    try { await fetch(origin); return origin; } catch { await setTimeout(100); }
  }
  throw new Error(`Local server did not start\n${logs}`);
}

before(async () => {
  project = await createTestFixture();
  browser = await chromium.launch({args:['--no-sandbox']});
});

after(async () => {
  await browser?.close();
  for (const process of servers) process.kill();
  await project?.cleanup();
});

test('static archive, details, themes and pagination work across three viewport sizes and four locales', async () => {
  run([project.astro,'build'],env);
  assert.match(run(['scripts/check-dist.ts'],env), /another-diary/);
  const origin = await start('preview',env);
  const errors: string[] = [];
  const page = await browser.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if(response.status() >= 400) errors.push(response.url()); });
  await page.goto(origin + base);
  await page.waitForURL(origin + base + 'ko/reviews/');
  const viewports = [['en',1280,'All reviews'],['ja',768,'すべてのレビュー'],['es',390,'Todas las reseñas'],['ko',360,'모든 리뷰']] as const;
  for (const [locale, width, heading] of viewports) {
    await page.setViewportSize({width,height:900});
    await page.goto(origin + base + locale + '/');
    await page.waitForURL(origin + base + locale + '/reviews/');
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    assert.equal(await page.getByRole('heading',{level:1,name:heading}).isVisible(),true);
    assert.equal(await page.locator('.site-header nav a').count(),1);
    assert.equal(await page.locator('.site-header .wordmark').getAttribute('href'),`${base}${locale}/reviews/`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    const poster = page.locator('[data-review]:visible img').first();
    await poster.evaluate((image: HTMLImageElement) => image.decode());
    assert.equal(await poster.evaluate((image: HTMLImageElement) => image.naturalWidth > 0),true);
  }
  await page.goto(origin + base + 'en/reviews/');
  assert.equal(await page.locator('[data-review]:visible').count(),12);
  await page.getByRole('button',{name:'Next'}).click();
  assert.equal(await page.locator('[data-page-label]').textContent(),`Page 2 of ${Math.ceil(project.publicReviewCount / 12)}`);
  await page.getByRole('searchbox').fill('synthetic film 125');
  assert.equal(await page.locator('[data-review]:visible').count(),1);
  await page.locator('select[name=genre]').selectOption('mystery');
  assert.equal(await page.getByText('No reviews match these filters.').isVisible(),true);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByText('No reviews match these filters.').waitFor({state:'hidden'});
  assert.equal(await page.locator('[data-review]:visible').count(),12);
  await page.getByRole('button',{name:'Switch color theme'}).click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  await page.goto(origin + base + 'en/reviews/blue-hour/');
  const reviewBody = page.locator('.reading .prose');
  assert.match(await reviewBody.innerText(), /The film takes its time/);
  assert.equal(await page.getByRole('combobox').count(),0);
  await page.locator('.languages summary').click();
  await page.getByRole('link',{name:'한국어'}).click();
  await page.waitForURL(origin + base + 'ko/reviews/blue-hour/');
  assert.equal(await reviewBody.getAttribute('lang'),'ko');
  assert.doesNotMatch(await reviewBody.innerText(), /The film takes its time/);
  await page.goto(origin + base + 'es/reviews/blue-hour/');
  assert.equal(await page.getByRole('heading',{name:'La hora azul'}).isVisible(),true);
  assert.equal(await reviewBody.getAttribute('lang'),'es');
  assert.match(await reviewBody.innerText(), /La película cuenta sin prisa/);
  await page.goto(origin + base + 'es/reviews/synthetic-001/');
  assert.equal(await page.getByText('Se muestra el texto original',{exact:false}).isVisible(),true);
  assert.equal(await reviewBody.getAttribute('lang'),'en');
  await page.goto(origin + base + 'en/reviews/red-curtain/');
  assert.equal(await page.getByText(/The missing letter/).isVisible(),false);
  await page.getByText('Show review with spoilers').click();
  assert.equal(await page.getByText(/The missing letter/).isVisible(),true);
  await page.goto(origin + base + 'en/reviews/jurassic-park/');
  assert.equal(await page.getByRole('link', {name:'Official film page'}).count(),0);
  assert.equal(await page.locator('section.neighbors').count(),0);
  await page.locator('.languages summary').click();
  await page.getByRole('link',{name:'日本語'}).click();
  await page.waitForURL(origin + base + 'ja/reviews/jurassic-park/');
  await page.locator('nav.near-links').getByRole('link', {name:/タイタニック/}).click();
  await page.waitForURL(origin + base + 'ja/reviews/titanic/');
  assert.equal(await page.getByRole('heading', {name:'タイタニック', exact:true}).isVisible(),true);
  assert.equal(await reviewBody.getAttribute('lang'),'ja');
  await page.reload();
  assert.equal(await reviewBody.getAttribute('lang'),'ja');
  assert.deepEqual(errors,[]);
  assert.equal((await fetch(origin + base + 'en/about/')).status,404);
  assert.equal((await fetch(origin + base + 'en/reviews/local-only/')).status,404);
  assert.equal((await fetch(origin + base + 'en/review-template/titanic/')).status,404);
  await page.close();
});

test('private desktop preview displays imported drafts, then approval prepares the selected review', async () => {
  await writeFile(resolve(project.fixture,'workspace/drafts/notion-hidden-ano.md'),markdown({
    id:'notion-hidden-ano',title:'Año 63',language:'es',publishedDate:'2026-12-05',draft:true,
  }, 'An imported draft hidden from the preview.'));
  const origin = await start('dev', {...process.env, ASTRO_TELEMETRY_DISABLED:'1'}, ['--mode','drafts']);
  const page = await browser.newPage();
  await page.goto(origin+'/ja/reviews/');
  assert.equal(await page.getByRole('link',{name:'Año 63'}).count(),0);
  assert.equal((await page.goto(origin+'/ja/reviews/notion-hidden-ano/'))?.status(),404);
  assert.equal((await page.goto(origin+'/ja/review-template/notion-hidden-ano/'))?.status(),404);
  await page.goto(origin+'/en/reviews/local-only/');
  assert.equal(await page.getByRole('heading',{name:'Private journal marker'}).isVisible(),true);
  assert.equal(await page.locator('dd[lang=en]').innerText(),'Sample Director');
  const image = page.locator('.detail-heading img');
  await image.evaluate((img: HTMLImageElement) => img.decode());
  assert.equal(await image.evaluate((image: HTMLImageElement) => image.naturalWidth),24);
  await page.goto(origin+'/ja/reviews/local-only/');
  assert.equal(await page.getByText('非公開プレビュー',{exact:true}).isVisible(),true);
  assert.equal(await page.locator('dd[lang=ja]').innerText(),'架空の監督');
  assert.equal(await page.locator('.reading .prose[lang=ja]').innerText(),'非公開の翻訳テスト。');
  const template = await page.goto(origin+'/ja/review-template/local-only/');
  assert.equal(template?.status(),200);
  assert.equal(await page.getByText('レビューテンプレートの非公開プレビュー',{exact:true}).isVisible(),true);
  assert.equal(await page.locator('.reading .prose[lang=ja]').innerText(),'非公開の翻訳テスト。');
  assert.equal(await page.getByText('鑑賞日',{exact:true}).count(),0);
  assert.equal(await page.locator('time[datetime="2026-12-03"]').count(),0);
  assert.equal(await page.locator('time[datetime="2026-12-04"]').isVisible(),true);
  assert.match(await page.locator('.detail-heading').innerText(), /SF[\s\S]*4\.5/);
  assert.equal(await page.locator('.languages a[hreflang=en]').getAttribute('href'),'/en/review-template/local-only/');
  assert.equal((await page.goto(origin+'/ja/review-template/titanic/'))?.status(),200);
  assert.equal(await page.getByRole('heading',{name:'タイタニック',exact:true}).isVisible(),true);
  assert.equal(await page.getByText('レビューテンプレートの非公開プレビュー',{exact:true}).isVisible(),true);
  assert.equal(await page.locator('.reading .prose').getAttribute('lang'),'ja');
  await page.locator('.languages summary').click();
  await page.getByRole('link',{name:'한국어'}).click();
  await page.waitForURL(origin+'/ko/review-template/titanic/');
  assert.equal(await page.getByRole('heading',{name:'타이타닉',exact:true}).isVisible(),true);
  const result = run(['scripts/content.ts','promote','local-only']);
  assert.match(result,/dryRun: true/);
  assert.match(run(['scripts/content.ts','promote','local-only','--approved']),/local-only\.md/);
  assert.equal(run(['scripts/content.ts','validate']).trim(),`Validated ${project.publicReviewCount + 1} public reviews.`);
  assert.match(run(['scripts/content.ts','delete','local-only','--published']),/dryRun: true/);
  assert.match(run(['scripts/content.ts','delete','local-only','--published','--approved']),/Removed 1 files/);
  await page.close();
});
