const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '../docs');
const prefix = '/democratic-risk-engine/';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let browser, server, url;
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.DRE_CHROMIUM_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  server = http.createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = path.resolve(root, pathname.slice(prefix.length), pathname.endsWith('/') ? 'index.html' : '');
    if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep)) return response.writeHead(404).end();
    try {
      const data = await fs.readFile(file);
      response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
      response.end(data);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port + prefix;
});
after(async () => {
  await browser?.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
});

async function capture(page, name) {
  const folder = process.env.DRE_SCREENSHOT_DIR;
  if (!folder) return;
  await fs.mkdir(folder, { recursive: true });
  await page.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
  await page.screenshot({ path: path.join(folder, name + '.jpg'), quality: 78, animations: 'disabled' });
}
for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
  test('two independent product entries at ' + width, async t => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    t.after(() => page.close());
    await page.route('https://raw.githubusercontent.com/**', route => route.abort());
    await page.goto(url);
    assert.equal(await page.locator('.portals a').count(), 2);
    assert.equal(await page.getByRole('link', { name: '開始探索' }).getAttribute('href'), 'journey/');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await capture(page, 'home-' + width);
    await page.getByRole('link', { name: '開始觀測' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(url + 'observatory/');
    assert.equal(await page.locator('#shortcut').isVisible(), false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.waitForFunction(() => document.querySelector('#evidence-list details') !== null);
    await capture(page, 'observatory-' + width);
    await page.getByRole('link', { name: '風控實驗室' }).click();
    await page.locator('#obs').fill('2');
    assert.equal(await page.locator('#result').textContent(), '未達假設算術門檻');
    await page.getByRole('link', { name: '研究與證據' }).click();
    await page.locator('#evidence-list summary').first().click();
    await page.getByRole('link', { name: '查閱官方原文' }).first().waitFor();
    await page.getByRole('link', { name: '返回首頁' }).click();
    await page.waitForURL(url);
    await page.getByRole('link', { name: '開始探索' }).click();
    await page.waitForURL(url + 'journey/');
  });
}

test('legacy anchors, old progress and evidence failure', async t => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  t.after(() => page.close());
  await page.route('https://raw.githubusercontent.com/**', route => route.abort());
  await page.route('**/journey/evidence.json', route => route.fulfill({ status: 503, body: '' }));
  await page.addInitScript(() => localStorage.setItem('dre.civic-journey.chapter-one.v1', '3'));
  for (const fragment of ['dashboard', 'lab', 'research', 'status', 'about']) {
    await page.goto(url + '#' + fragment);
    await page.waitForURL(url + 'observatory/#' + fragment);
    assert.equal(await page.locator('#' + fragment).count(), 1);
  }
  assert.equal(await page.locator('#shortcut').isVisible(), true);
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  await page.getByRole('link', { name: '全國法規資料庫' }).waitFor();
  await page.locator('#shortcut').click();
  await page.waitForURL(url + 'observatory/#lab');
  await page.getByRole('link', { name: '返回首頁' }).click();
  await page.getByRole('link', { name: '繼續探索' }).waitFor();
});
