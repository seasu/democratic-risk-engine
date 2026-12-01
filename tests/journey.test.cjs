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

async function goToStation(page, index, touch = false) {
  const spot = page.locator('[data-station="' + index + '"]');
  if (touch) await spot.tap();
  else await spot.click();
  await page.waitForFunction(index => {
    return document.querySelector('[data-station="' + index + '"]').classList.contains('nearby');
  }, index);
}

async function closeReward(page, item) {
  await page.getByRole('heading', { name: '線索入袋｜' + item }).waitFor();
  await page.getByRole('button', { name: '回到檔案室' }).click();
  await page.locator('#station-dialog').waitFor({ state: 'hidden' });
}

for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
  test('explore, unlock and share at ' + width + '×' + height, async t => {
    const touch = width < 768;
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'reduce' });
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
    });
    await page.goto(url);
    assert.match(await page.locator('#result').textContent(), /符合假設算術門檻/);
    await page.getByRole('link', { name: '開始第一章' }).click();
    await page.getByRole('heading', { name: '失落的一席' }).waitFor();
    await page.locator('#evidence-records article').last().waitFor();
    assert.equal(await page.locator('#evidence-records article').count(), 4);
    assert.match(await page.locator('#evidence').textContent(), /10 名出席委員/);
    assert.match(await page.locator('#progress-text').textContent(), /0 \/ 3/);
    await noOverflow(page);
    await capture(page, 'civic-journey-' + width);

    const walker = page.locator('#walker');
    const entrance = await walker.getAttribute('style');
    if (touch) await page.getByRole('button', { name: '往左' }).tap();
    else await page.locator('#scene').click({ position: { x: 40, y: 210 } });
    await page.waitForFunction(previous => document.querySelector('#walker').getAttribute('style') !== previous, entrance);
    // Return to the entrance so a locked marker can be tested with the character still.
    await page.reload();
    const initialLocation = await walker.getAttribute('style');
    const locked = page.locator('[data-station="2"]');
    assert.equal(await locked.getAttribute('aria-disabled'), 'true');
    await locked.click({ force: true });
    assert.equal(await walker.getAttribute('style'), initialLocation);
    assert.equal(await page.locator('#station-dialog').isVisible(), false);

    const guide = page.getByRole('button', { name: '檔案員' });
    if (touch) await guide.tap();
    else await guide.click();
    await page.waitForFunction(() => document.querySelector('#guide-spot').classList.contains('nearby'));
    await page.getByRole('button', { name: '互動', exact: true }).click();
    await page.getByText('我得在潮水漲上來前', { exact: false }).waitFor();
    await page.getByRole('button', { name: '回到檔案室' }).click();
    await goToStation(page, 0, touch);
    assert.notEqual(await walker.getAttribute('style'), initialLocation);
    if (touch) await page.getByRole('button', { name: '互動', exact: true }).tap();
    else await page.getByRole('button', { name: '互動', exact: true }).click();

    await page.getByRole('link', { name: '翻閱傳承之書的查證札記' }).click();
    assert.equal(new URL(page.url()).hash, '#book');
    await page.getByRole('button', { name: '互動', exact: true }).click();
    await answer(page, 'trial', 'not_met');
    assert.match(await page.locator('#trial-feedback').textContent(), /核對完/);
    for (const seat of await page.locator('.seat').all()) await seat.click();
    assert.match(await page.locator('#roster-status').textContent(), /已核對 4 個/);
    await answer(page, 'trial', 'met');
    assert.match(await page.locator('#trial-feedback').textContent(), /再試一次/);
    await answer(page, 'trial', 'not_met');
    await closeReward(page, '點名表');
    await page.locator('.burst').waitFor();
    assert.match(await page.locator('.item.collected').textContent(), /點名表/);
    assert.equal(await page.locator('[data-station="1"]').getAttribute('aria-disabled'), 'false');
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 3/);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 3/);

    await goToStation(page, 1, touch);
    await page.getByRole('button', { name: '互動', exact: true }).click();
    await answer(page, 'revision', 'correct');
    assert.match(await page.locator('#revision-feedback').textContent(), /先比對簽認版/);
    await page.getByLabel('採用簽認版').check();
    assert.match(await page.locator('#comparison').textContent(), /4 人，未達門檻.*5 人，已達門檻/);
    await answer(page, 'revision', 'legal');
    assert.match(await page.locator('#revision-feedback').textContent(), /再試一次/);
    await answer(page, 'revision', 'correct');
    await closeReward(page, '簽認版');

    await goToStation(page, 2, touch);
    await page.getByRole('button', { name: '互動', exact: true }).click();
    assert.equal(await page.locator('#incoming').isVisible(), false);
    await page.getByRole('button', { name: '接收訊號' }).click();
    await page.locator('#incoming').waitFor();
    await answer(page, 'transfer', 'unknown');
    await page.getByText('境界突破', { exact: true }).waitFor();
    assert.equal(await page.locator('#cultivation-score').textContent(), '3 / 3');
    await closeReward(page, '查證章');
    await page.getByText('成就已取得｜證據追跡者').waitFor();
    await noOverflow(page);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 3/);
    assert.equal(await page.locator('.item.collected').count(), 3);
    await page.getByRole('link', { name: '開啟證據與限制' }).click();
    assert.equal(new URL(page.url()).hash, '#evidence');
    await page.getByText('分享第一章', { exact: true }).click();
    await page.getByRole('button', { name: '分享或複製學習卡' }).click();
    const card = page.getByLabel('選取以下文字，手動複製');
    await card.waitFor();
    assert.match(await card.inputValue(), /虛構會議.*法源.*2026-12-01/);
    assert.match(await card.inputValue(), /democratic-risk-engine\/journey\//);
    await page.getByRole('button', { name: '重新探索' }).click();
    assert.match(await page.locator('#progress-text').textContent(), /0 \/ 3/);
    assert.equal(await page.locator('#unlocked').isVisible(), true);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 3/);
    assert.deepEqual(errors, []);
  });
}

test('keyboard movement and map fallback work with storage and evidence unavailable', async t => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.route('**/evidence.json', route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); }
    });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(url + 'journey/');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), '跳至主要內容');
  assert.equal(await page.locator(':focus').evaluate(node => getComputedStyle(node).outlineStyle), 'solid');
  const scene = page.locator('#scene');
  await scene.focus();
  const position = await page.locator('#walker').getAttribute('style');
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(previous => document.querySelector('#walker').getAttribute('style') !== previous, position);
  await page.keyboard.up('ArrowLeft');
  const spot = page.getByRole('button', { name: '點名桌，可探索' });
  await spot.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('[data-station="0"]').classList.contains('nearby'));
  await page.keyboard.press('e');
  await page.getByRole('heading', { name: '點名桌' }).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#station-dialog').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement.id === 'scene');
  assert.match(await page.locator('#save-status').textContent(), /無法使用瀏覽器儲存/);
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  assert.match(await page.getByRole('link', { name: '全國法規資料庫' }).getAttribute('href'), /law\.moj\.gov\.tw/);
});
