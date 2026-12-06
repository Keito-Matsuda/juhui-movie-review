import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'node:net';
import { spawn, type ChildProcess } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium, type Browser } from 'playwright';
import { createTestFixture } from '../scripts/test-fixture.ts';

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
  assert.match(run([project.astro,'build'],env), /562 page\(s\) built/);
  assert.match(run(['scripts/check-dist.ts'],env), /another-diary/);
  const origin = await start('preview',env);
  const errors: string[] = [];
  const page = await browser.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if(response.status() >= 400) errors.push(response.url()); });
  for (const [locale, width] of [['en',1280],['ja',768],['es',390],['ko',360]] as const) {
    await page.setViewportSize({width,height:900});
    await page.goto(origin + base + locale + '/');
    assert.equal(await page.locator('html').getAttribute('lang'),locale);
    assert.equal(await page.locator('h1').textContent(),'My Film Diary');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    assert.equal(await page.locator('.feature img').evaluate(img => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0),true);
  }
  await page.goto(origin + base + 'en/reviews/');
  assert.equal(await page.locator('[data-review]:visible').count(),12);
  await page.getByRole('button',{name:'Next'}).click();
  assert.match((await page.locator('[data-page-label]').textContent())!, /Page 2 of 12/);
  await page.getByRole('searchbox').fill('synthetic film 125');
  assert.equal(await page.locator('[data-review]:visible').count(),1);
  await page.getByLabel('Genre',{exact:true}).selectOption('mystery');
  assert.equal(await page.getByText('No reviews match these filters.').isVisible(),true);
  await page.getByRole('button',{name:'Clear filters'}).click();
  assert.equal(await page.locator('[data-review]:visible').count(),12);
  await page.getByRole('button',{name:'Switch color theme'}).click();
  const theme = await page.locator('html').getAttribute('data-theme');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
  await page.goto(origin + base + 'en/reviews/blue-hour/');
  assert.match((await page.locator('[data-language=en]').innerText()), /The film takes its time/);
  await page.getByLabel('Review language').selectOption('ko');
  assert.equal(await page.locator('[data-language=ko]').isVisible(),true);
  await page.goto(origin + base + 'es/reviews/blue-hour/');
  assert.equal(await page.getByRole('heading',{name:'La hora azul'}).isVisible(),true);
  assert.match(await page.locator('[data-language=es]').innerText(), /La película cuenta sin prisa/);
  await page.goto(origin + base + 'es/reviews/synthetic-001/');
  assert.equal(await page.getByText('Se muestra el texto original',{exact:false}).isVisible(),true);
  await page.goto(origin + base + 'en/reviews/red-curtain/');
  assert.equal(await page.getByText(/The missing letter/).isVisible(),false);
  await page.getByText('Show review with spoilers').click();
  assert.equal(await page.getByText(/The missing letter/).isVisible(),true);
  await page.goto(origin + base + 'en/reviews/jurassic-park/');
  assert.deepEqual(await page.getByLabel('Review language').locator('option').evaluateAll(
    options => options.map(option => (option as HTMLOptionElement).value),
  ), ['ko', 'ja', 'en', 'es']);
  await page.getByLabel('Review language').selectOption('ja');
  assert.equal(await page.getByRole('link', {name:'Official film page'}).count(),0);
  assert.equal(await page.locator('section.neighbors').count(),0);
  await page.locator('nav.near-links').getByRole('link', {name:/Titanic/}).click();
  await page.waitForURL(origin + base + 'en/reviews/titanic/?lang=ja');
  assert.equal(await page.getByRole('heading', {name:'Titanic', exact:true}).isVisible(),true);
  assert.equal(await page.locator('[data-language=ja]').isVisible(),true);
  assert.equal(await page.locator('[data-language=en]').isVisible(),false);
  await page.reload();
  assert.equal(await page.getByLabel('Review language').inputValue(),'ja');
  await page.goto(origin + base + 'en/about/');
  assert.equal(await page.getByRole('heading',{name:'About',exact:true}).isVisible(),true);
  assert.deepEqual(errors,[]);
  assert.equal((await fetch(origin + base + 'en/reviews/local-only/')).status,404);
  await page.close();
});

test('private desktop preview displays imported drafts, then approval prepares the selected review', async () => {
  const origin = await start('dev', {...process.env, ASTRO_TELEMETRY_DISABLED:'1'}, ['--mode','drafts']);
  const page = await browser.newPage();
  await page.goto(origin+'/en/reviews/local-only/');
  assert.equal(await page.getByRole('heading',{name:'Private journal marker'}).isVisible(),true);
  const image = page.locator('.detail-heading img');
  await image.evaluate((img: HTMLImageElement) => img.decode());
  assert.equal(await image.evaluate((image: HTMLImageElement) => image.naturalWidth),24);
  const result = run(['scripts/content.ts','promote','local-only']);
  assert.match(result,/dryRun: true/);
  assert.match(run(['scripts/content.ts','promote','local-only','--approved']),/local-only\.md/);
  assert.match(run(['scripts/content.ts','validate']),/138 public reviews/);
  assert.match(run(['scripts/content.ts','delete','local-only','--published']),/dryRun: true/);
  assert.match(run(['scripts/content.ts','delete','local-only','--published','--approved']),/Removed 1 files/);
  await page.close();
});
