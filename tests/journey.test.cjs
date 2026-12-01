const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { test, before, after } = require('node:test');
const { chromium } = require('playwright');

const prefix = '/democratic-risk-engine/';
const root = path.resolve(__dirname, '../docs');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp'
};
const server = http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const relative = pathname.slice(prefix.length);
  const file = path.resolve(root, relative, ...(pathname.endsWith('/') ? ['index.html'] : []));
  if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep) || !types[path.extname(file)]) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await fs.readFile(file);
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] }).end(content);
  } catch {
    response.writeHead(404).end();
  }
});

let browser;
let url;
before(async () => {
  const executablePath = process.env.DRE_CHROMIUM_PATH || undefined;
  browser = await chromium.launch({ executablePath });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port + prefix;
});
after(async () => {
  await browser?.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
});

async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}

async function capture(page, name) {
  if (!process.env.DRE_SCREENSHOT_DIR) return;
  const folder = process.env.DRE_SCREENSHOT_DIR;
  await fs.mkdir(folder, { recursive: true });
  await page.screenshot({ path: path.join(folder, name + '.png'), fullPage: true });
}

async function answer(page, form, value) {
  const step = page.locator('#' + form);
  await step.locator('input[value="' + value + '"]').check();
  await step.getByRole('button').click();
}

for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
  test('complete the chapter at ' + width + '×' + height + ', reopen and share', async t => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 768, reducedMotion: 'reduce' });
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith(url) && !response.ok()) errors.push(response.url());
    });
    await page.route('https://raw.githubusercontent.com/**', route => route.abort());
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: async () => { throw new Error('Unsupported'); } });
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => { throw new Error('Permission denied'); } }
      });
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : original.call(this, type, ...args);
      };
    });
    await page.goto(url);
    await noOverflow(page);
    assert.match(await page.locator('#result').textContent(), /符合假設算術門檻/);
    await page.getByRole('link', { name: '開始第一章' }).click();
    await page.getByRole('heading', { name: '失落的一席' }).waitFor();
    assert.match(await page.locator('#progress-text').textContent(), /0 \/ 3/);
    await page.locator('#evidence-records article').last().waitFor();
    assert.equal(await page.locator('#evidence-records article').count(), 4);
    assert.match(await page.locator('#evidence').textContent(), /10 名出席委員/);
    await noOverflow(page);
    await capture(page, 'civic-journey-' + width);

    await page.getByRole('link', { name: '進入檔案室' }).click();
    await page.getByRole('link', { name: '翻閱傳承之書的查證札記' }).click();
    assert.equal(new URL(page.url()).hash, '#book');

    await page.locator('#stop-3 summary').click();
    await answer(page, 'transfer', 'unknown');
    assert.match(await page.locator('#transfer-feedback').textContent(), /請先完成/);
    await answer(page, 'trial', 'met');
    assert.match(await page.locator('#trial-feedback').textContent(), /再試一次/);
    await answer(page, 'trial', 'not_met');
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 3/);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 3/);

    await answer(page, 'revision', 'correct');
    assert.match(await page.locator('#revision-feedback').textContent(), /先勾選/);
    await page.getByLabel('採用簽認版').check();
    assert.match(await page.locator('#comparison').textContent(), /4 人，未達門檻.*5 人，已達門檻/);
    await answer(page, 'revision', 'legal');
    assert.match(await page.locator('#revision-feedback').textContent(), /再試一次/);
    await answer(page, 'revision', 'correct');
    await answer(page, 'transfer', 'unknown');
    await page.getByText('成就已取得｜證據追跡者').waitFor();
    await noOverflow(page);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 3/);
    await page.getByRole('link', { name: '開啟證據與限制' }).click();
    assert.equal(new URL(page.url()).hash, '#evidence');

    await page.getByText('分享第一章', { exact: true }).click();
    await page.getByRole('button', { name: '分享或複製學習卡' }).click();
    const card = page.getByLabel('選取以下文字，手動複製');
    await card.waitFor();
    assert.match(await card.inputValue(), /虛構會議.*法源.*2026-12-01/);
    assert.match(await card.inputValue(), /democratic-risk-engine\/journey\//);
    assert.deepEqual(errors, []);
  });
}

test('keyboard focus and blocked storage/evidence preserve a playable route', async t => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.route('**/evidence.json', route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); }
    });
  });
  await page.goto(url + 'journey/');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), '跳至主要內容');
  assert.equal(await page.locator(':focus').evaluate(node => getComputedStyle(node).outlineStyle), 'solid');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#main');
  const firstChoice = page.getByLabel('已達門檻', { exact: true });
  await firstChoice.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#progress-text').textContent(), /1 \/ 3/);
  assert.match(await page.locator('#save-status').textContent(), /無法使用瀏覽器儲存/);
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  assert.match(await page.getByRole('link', { name: '全國法規資料庫' }).getAttribute('href'), /law\.moj\.gov\.tw/);
});
