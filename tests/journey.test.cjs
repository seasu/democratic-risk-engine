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
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg'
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
  browser = await chromium.launch({
    executablePath,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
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

async function capture(page, name, fullPage = true) {
  if (!process.env.DRE_SCREENSHOT_DIR) return;
  const folder = process.env.DRE_SCREENSHOT_DIR;
  await fs.mkdir(folder, { recursive: true });
  await page.screenshot({ path: path.join(folder, name + '.png'), fullPage });
}

async function activate(locator, touch) {
  if (touch) await locator.tap();
  else await locator.click();
}

async function goToStation(page, name, touch = false) {
  await activate(page.getByRole('button', { name: '前往' + name, exact: true }), touch);
  await page.getByRole('dialog', { name, exact: true }).waitFor();
}

async function closeReward(page, item) {
  await page.getByRole('heading', { name: '線索入袋｜' + item }).waitFor();
  await page.getByRole('button', { name: '繼續探索' }).click();
  await page.locator('#station-dialog').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement.id === 'scene');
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
    await page.getByRole('link', { name: '進入遊戲' }).click();
    await page.getByRole('heading', { name: '失落的一席' }).waitFor();
    await page.locator('#scene[data-view="3d"]').waitFor();
    await page.locator('#evidence-records article').last().waitFor();
    assert.equal(await page.locator('#evidence-records article').count(), 4);
    assert.match(await page.locator('#evidence').textContent(), /10 名出席委員/);
    assert.match(await page.locator('#progress-text').textContent(), /0 \/ 6/);
    await noOverflow(page);
    assert.ok(await page.locator('#scene').evaluate(scene => {
      const rect = scene.getBoundingClientRect();
      return rect.top === 0 && rect.left === 0 &&
        Math.abs(rect.height - innerHeight) <= 1 &&
        Math.abs(rect.width - document.documentElement.clientWidth) <= 1;
    }));
    await capture(page, 'civic-journey-' + width, false);

    const walker = page.locator('#walker');
    const entrance = await walker.getAttribute('style');
    const scene = page.locator('#scene');
    const viewport = await scene.boundingBox();
    const ground = { position: { x: Math.round(viewport.width * .67), y: Math.round(viewport.height * .5) } };
    if (touch) await scene.tap(ground);
    else await scene.click(ground);
    await page.waitForFunction(previous => document.querySelector('#walker').getAttribute('style') !== previous, entrance);
    await page.reload();
    await page.locator('#scene[data-view="3d"]').waitFor();
    const initialLocation = await walker.getAttribute('style');
    const locked = page.locator('[data-station="2"]');
    assert.equal(await locked.getAttribute('aria-disabled'), 'true');
    assert.equal(await page.locator('#station-dialog').isVisible(), false);

    const camera = await page.locator('#guide-spot').getAttribute('style');
    const guide = page.getByRole('button', { name: '檔案員' });
    await activate(guide, touch);
    await page.getByRole('dialog', { name: '檔案員' }).waitFor();
    await page.getByText('我得在潮水漲上來前', { exact: false }).waitFor();
    await page.getByRole('button', { name: '繼續探索' }).click();
    await page.waitForFunction(() => document.activeElement.id === 'scene');
    await goToStation(page, '點名桌', touch);
    assert.notEqual(await walker.getAttribute('style'), initialLocation);
    assert.notEqual(await page.locator('#guide-spot').getAttribute('style'), camera);
    assert.equal(await page.locator('#location-name').textContent(), '檔案街');

    await page.getByRole('link', { name: '翻閱查證札記' }).click();
    assert.equal(new URL(page.url()).hash, '#book');
    await page.waitForFunction(() => document.activeElement.id === 'book');
    await goToStation(page, '點名桌', touch);
    const originalRoster = page.locator('#original-seats');
    assert.equal(await page.locator('#threshold-tool').isVisible(), false);
    const firstSeat = originalRoster.getByRole('button', { name: '核對第 1 席' });
    await activate(firstSeat, touch);
    await activate(firstSeat, touch);
    assert.match(await page.locator('#roster-status').textContent(), /已核對 1 個/);
    for (const seat of await originalRoster.getByRole('button').all()) await activate(seat, touch);
    assert.match(await page.locator('#roster-status').textContent(), /已核對 4 個/);
    assert.equal(await page.locator('#stamp-original').isEnabled(), false);
    const ruler = page.locator('#threshold-ruler');
    await activate(ruler.getByRole('button', { name: '4 人', exact: true }), touch);
    assert.match(await page.locator('#ruler-feedback').textContent(), /標記太低/);
    await activate(ruler.getByRole('button', { name: '6 人', exact: true }), touch);
    assert.equal(await page.locator('#stamp-original').isEnabled(), false);
    await activate(ruler.getByRole('button', { name: '5 人', exact: true }), touch);
    assert.match(await page.locator('#ruler-feedback').textContent(), /四人，未達門檻/);
    await capture(page, 'station-a-' + width, false);
    await activate(page.locator('#stamp-original'), touch);
    await closeReward(page, '點名表');
    await page.locator('.burst').waitFor();
    assert.match(await page.locator('.item.collected').textContent(), /點名表/);
    assert.equal(await page.locator('[data-station="1"]').getAttribute('aria-disabled'), 'false');
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 6/);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /1 \/ 6/);
    assert.equal(await page.locator('[data-note="0"]').isVisible(), true);
    assert.equal(await page.locator('[data-note="1"]').isVisible(), false);

    await goToStation(page, '更正臺', touch);
    assert.equal(await page.locator('#location-name').textContent(), '石階廣場');
    const correctSeat = page.getByRole('button', { name: '放到第 7 席' });
    await activate(correctSeat, touch);
    assert.match(await page.locator('#comparison').textContent(), /先拿起/);
    await activate(page.locator('#signed-slip'), touch);
    await activate(page.getByRole('button', { name: '放到第 8 席' }), touch);
    assert.match(await page.locator('#comparison').textContent(), /席號不相符/);
    assert.equal(await page.locator('#stamp-revision').isEnabled(), false);
    await activate(correctSeat, touch);
    assert.equal(await correctSeat.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#original-count').textContent(), '4 人');
    assert.equal(await page.locator('#revision-count').textContent(), '5 人');
    await capture(page, 'station-b-' + width, false);
    await activate(page.locator('#stamp-revision'), touch);
    await closeReward(page, '簽認版');

    await goToStation(page, '收訊臺', touch);
    assert.equal(await page.locator('#location-name').textContent(), '海岬步道');
    assert.equal(await page.locator('#incoming').isVisible(), false);
    await activate(page.getByRole('button', { name: '接收訊號' }), touch);
    await page.locator('#incoming').waitFor();
    const originalSources = page.locator('[data-file="verified"]');
    await activate(page.locator('[data-source="rumor"]'), touch);
    await activate(originalSources, touch);
    assert.match(await page.locator('#filing-feedback').textContent(), /無法證明本案/);
    assert.equal(await page.locator('#file-case').isEnabled(), false);
    await activate(page.locator('[data-file="rumor"]'), touch);
    assert.equal(await page.locator('#file-case').isEnabled(), false);
    await activate(page.locator('[data-source="old-rule"]'), touch);
    await activate(originalSources, touch);
    assert.match(await page.locator('#filing-feedback').textContent(), /無法證明本案/);
    assert.equal(await page.locator('#file-case').isEnabled(), false);
    await activate(page.locator('[data-file="old-rule"]'), touch);
    assert.equal(await originalSources.locator('span').textContent(), '空');
    assert.match(await page.locator('#filing-feedback').textContent(), /規則、適用分母與原始出席紀錄/);
    await capture(page, 'station-c-' + width, false);
    await activate(page.locator('#file-case'), touch);
    await page.getByText('境界突破', { exact: true }).waitFor();
    assert.equal(await page.locator('#cultivation-score').textContent(), '3 / 6');
    await page.getByText('阿汐傳來新任務', { exact: false }).waitFor();
    assert.equal(await page.locator('[data-station="3"]').getAttribute('aria-disabled'), 'false');
    assert.equal(await page.locator('[data-station="4"]').getAttribute('aria-disabled'), 'true');
    await closeReward(page, '查證章');
    await page.getByText('成就已取得｜證據追跡者').waitFor();
    await noOverflow(page);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 6/);
    assert.equal(await page.locator('.item.collected').count(), 3);
    assert.equal(await page.locator('#field-notes details:visible').count(), 3);
    await page.locator('[data-note="1"] summary').click();
    await page.locator('#cec-meeting-rules-corrections').waitFor();
    await page.getByRole('link', { name: '閱讀真實會議紀錄更正規則' }).click();
    assert.equal(new URL(page.url()).hash, '#cec-meeting-rules-corrections');
    await page.getByRole('link', { name: '開啟證據與限制' }).click();
    assert.equal(new URL(page.url()).hash, '#evidence');
    await page.getByText('分享第一章', { exact: true }).click();
    await page.getByRole('button', { name: '分享或複製學習卡' }).click();
    const card = page.getByLabel('選取以下文字，手動複製');
    await card.waitFor();
    assert.match(await card.inputValue(), /虛構會議.*法源.*2026-12-01/);
    assert.match(await card.inputValue(), /democratic-risk-engine\/journey\//);
    await page.locator('#game-menu summary').click();
    await page.getByRole('button', { name: '重新探索' }).click();
    assert.match(await page.locator('#progress-text').textContent(), /0 \/ 6/);
    assert.equal(await page.locator('#unlocked').isVisible(), true);
    assert.equal(await page.locator('#field-notes details:visible').count(), 3);
    await page.locator('#game-menu summary').click();
    await page.getByRole('button', { name: '回到原進度' }).click();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 6/);
    await page.reload();
    assert.match(await page.locator('#progress-text').textContent(), /3 \/ 6/);
    assert.deepEqual(errors, []);
  });
}

test('arrow keys and WASD move in all directions without clicking the map', async t => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  t.after(() => page.close());
  const walker = page.locator('#walker');
  for (const keys of [['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], ['a', 'D', 'w', 'S']]) {
    await page.goto(url + 'journey/');
    await page.locator('#scene[data-view="3d"]').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
    for (const [index, key] of keys.entries()) {
      const [axis, sign] = [['left', -1], ['left', 1], ['top', -1], ['top', 1]][index];
      const start = await walker.evaluate((node, axis) => parseFloat(node.style[axis]), axis);
      await page.keyboard.down(key);
      await page.waitForFunction(({ axis, start, sign }) => {
        const position = parseFloat(document.getElementById('walker').style[axis]);
        return (position - start) * sign > 0.5;
      }, { axis, start, sign });
      await page.keyboard.up(key);
      await page.waitForFunction(() => !document.getElementById('walker').classList.contains('walking'));
    }
    assert.equal(await page.locator(':focus').getAttribute('id'), 'scene');
    assert.equal(await page.evaluate(() => scrollY), 0);
  }
  const beforeTap = await walker.evaluate(node => parseFloat(node.style.left));
  await page.locator('#scene').evaluate(scene => {
    const key = { key: 'ArrowLeft', code: 'ArrowLeft', bubbles: true, cancelable: true };
    scene.dispatchEvent(new KeyboardEvent('keydown', key));
    scene.dispatchEvent(new KeyboardEvent('keyup', key));
  });
  await page.waitForFunction(start => parseFloat(document.getElementById('walker').style.left) < start, beforeTap);

  await page.locator('#game-menu summary').click();
  const nav = page.getByRole('link', { name: '公開證據' });
  await nav.focus();
  const position = await walker.getAttribute('style');
  await page.keyboard.press('a');
  assert.equal(await walker.getAttribute('style'), position);
});

test('the full-size desktop uses a bounded WebGL drawing buffer', async t => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  t.after(() => page.close());
  await page.goto(url + 'journey/');
  await page.locator('#scene[data-view="3d"]').waitFor();
  const result = await page.locator('#harbor-3d').evaluate(canvas => ({
    pixels: canvas.width * canvas.height,
    aspectError: Math.abs(canvas.width / canvas.height - canvas.clientWidth / canvas.clientHeight),
    antialias: canvas.getContext('webgl').getContextAttributes().antialias
  }));
  assert.ok(result.pixels > 1_400_000 && result.pixels < 1_510_000);
  assert.ok(result.aspectError < .01);
  assert.equal(result.antialias, false);
});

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
  const waypoint = page.getByRole('button', { name: '前往點名桌' });
  await waypoint.press('Enter');
  await page.getByRole('dialog', { name: '點名桌' }).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#station-dialog').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement.id === 'scene');
  await page.keyboard.press('E');
  for (const seat of await page.locator('#original-seats button').all()) await seat.press('Enter');
  await page.getByRole('button', { name: '5 人', exact: true }).press('Enter');
  await page.locator('#stamp-original').press('Enter');
  await page.getByRole('heading', { name: '線索入袋｜點名表' }).waitFor();
  assert.match(await page.locator('#save-status').textContent(), /無法使用瀏覽器儲存/);
  await page.getByRole('button', { name: '繼續探索' }).press('Enter');
  // The close handler restores scene focus when it adds the reward effect.
  await page.locator('.burst').waitFor();
  await page.waitForFunction(() => document.activeElement.id === 'scene');
  await page.locator('[data-note="0"] summary').press('Enter');
  const fallback = page.getByRole('link', { name: '對照真實會議法規' });
  assert.equal(await fallback.getAttribute('href'), '#evidence');
  await fallback.press('Enter');
  assert.equal(new URL(page.url()).hash, '#evidence');
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  assert.match(await page.getByRole('link', { name: '全國法規資料庫' }).getAttribute('href'), /law\.moj\.gov\.tw/);
});

test('a mobile left-side drag moves the joystick and discovers a landmark', async t => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  t.after(() => page.close());
  await page.goto(url + 'journey/');
  await page.locator('#scene[data-view="3d"]').waitFor();
  const bounds = await page.locator('#scene').boundingBox();
  const x = Math.round(bounds.x + bounds.width * .27);
  const y = Math.round(bounds.y + bounds.height * .72);
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 57, y }] });
  await page.getByRole('dialog', { name: '潮汐留言板' }).waitFor();
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.getByText('較新的那張補了日期和簽名', { exact: false }).waitFor();
  assert.match(await page.locator('#progress-text').textContent(), /0 \/ 6/);
  await page.getByRole('button', { name: '繼續探索' }).tap();
  await page.waitForFunction(() => document.activeElement.id === 'scene');
  assert.equal(await page.locator('#station-dialog').isVisible(), false);
  assert.equal(await page.locator('#walker').evaluate(node => node.classList.contains('walking')), false);
});

test('Ocean Flow draws the 3D world and original breakthrough with opt-in audio', async t => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  t.after(() => page.close());
  await page.addInitScript(() => {
    const draw = WebGLRenderingContext.prototype.drawArrays;
    window.webglDraws = { harbor: 0, ascend: 0 };
    WebGLRenderingContext.prototype.drawArrays = function(...args) {
      if (this.canvas.id === 'harbor-3d') window.webglDraws.harbor++;
      if (this.canvas.parentElement?.id === 'ascend') window.webglDraws.ascend++;
      return draw.apply(this, args);
    };
  });
  await page.goto(url + 'journey/');
  await page.locator('#scene[data-view="3d"]').waitFor();
  await page.waitForFunction(() => window.webglDraws.harbor > 50);
  await capture(page, 'ocean-flow-harbor-390', false);
  const menu = page.locator('#game-menu summary');
  await menu.tap();
  const music = page.waitForResponse(response => response.url().endsWith('/audio/bgm-loop.mp3'));
  await page.getByRole('button', { name: '播放《洋流》配樂' }).tap();
  assert.equal((await music).ok(), true);
  assert.equal(await page.getByRole('button', { name: '靜音' }).getAttribute('aria-pressed'), 'true');
  await menu.tap();

  const view = await page.locator('#scene').boundingBox();
  const player = await page.locator('#walker').getAttribute('style');
  const marker = await page.locator('#guide-spot').getAttribute('style');
  const client = await page.context().newCDPSession(page);
  const x = Math.round(view.x + view.width * .62), y = Math.round(view.y + view.height * .69);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 43, y }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(before => document.getElementById('guide-spot').getAttribute('style') !== before, marker);
  assert.equal(await page.locator('#walker').getAttribute('style'), player);

  await goToStation(page, '點名桌', true);
  await page.getByText('象靈的試煉', { exact: true }).waitFor();
  for (const seat of await page.locator('#original-seats button').all()) await seat.tap();
  await page.getByRole('button', { name: '5 人', exact: true }).tap();
  await page.locator('#stamp-original').tap();
  const animation = page.getByRole('dialog', { name: '通過試煉' });
  await animation.waitFor();
  await page.waitForFunction(() => window.webglDraws.ascend > 50);
  await page.locator('#ascend.icon').waitFor();
  await capture(page, 'ocean-flow-trial-victory-390', false);
  const victory = page.waitForResponse(response => response.url().endsWith('/audio/victory.mp3'));
  await animation.getByRole('button', { name: '略過動畫' }).tap();
  assert.equal((await victory).ok(), true);
  await closeReward(page, '點名表');
  await menu.tap();
  await page.getByRole('button', { name: '切換 2D 地圖' }).tap();
  await page.locator('#scene[data-view="2d"]').waitFor();
  await page.getByRole('button', { name: '切換 3D 地圖' }).tap();
  await page.locator('#scene[data-view="3d"]').waitFor();
  const fullscreen = page.getByRole('button', { name: '進入全螢幕' });
  if (await fullscreen.isVisible()) {
    await fullscreen.tap();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'trail');
    await menu.tap();
    await page.getByRole('link', { name: '傳承之書', exact: true }).tap();
    await page.waitForFunction(() => !document.fullscreenElement && location.hash === '#book');
  }
});

test('an existing chapter-one save can play, resume and finish the second quest arc', async t => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce'
  });
  t.after(() => page.close());
  await page.addInitScript(() => {
    localStorage.setItem('dre.civic-journey.chapter-one.v1', '3');
  });
  await page.goto(url + 'journey/');
  await page.locator('#scene[data-view="3d"]').waitFor();
  assert.match(await page.locator('#progress-text').textContent(), /3 \/ 6/);
  await page.getByRole('heading', { name: '錯時的公告', exact: true }).waitFor();
  await page.locator('#game-menu summary').tap();
  const journal = page.locator('#quest-list');
  assert.match(await journal.textContent(), /失落的一席 · 3 \/ 3/);
  assert.match(await journal.textContent(), /潮口告示亭 · 進行中/);
  await capture(page, 'harbor-quest-journal-390', false);
  await page.locator('#game-menu summary').tap();

  async function placeCard(text, destination) {
    await page.getByRole('button', { name: text }).tap();
    await page.getByRole('button', { name: destination }).tap();
  }
  await goToStation(page, '潮口告示亭', true);
  await placeCard('4/14 · 轉傳截圖', '① 最早');
  assert.match(await page.locator('#publication-timeline [role="status"]').textContent(), /轉傳日和原公告日/);
  assert.equal(await page.getByRole('button', { name: '收錄公告時間線' }).isEnabled(), false);
  await placeCard('4/12 · 原公告', '① 最早');
  await placeCard('4/13 · 修正公告', '② 其次');
  await placeCard('4/14 · 轉傳截圖', '③ 最晚');
  await capture(page, 'harbor-quest-timeline-390', false);
  await page.getByRole('button', { name: '收錄公告時間線' }).tap();
  await closeReward(page, '公告時間線');
  await page.reload();
  assert.match(await page.locator('#progress-text').textContent(), /4 \/ 6/);
  assert.equal(await page.locator('[data-station="4"]').getAttribute('aria-disabled'), 'false');
  assert.equal(await page.locator('[data-station="5"]').getAttribute('aria-disabled'), 'true');

  await goToStation(page, '防波堤巡查點', true);
  await placeCard('東碼頭巡查牌', /^西碼頭\s*空$/);
  assert.match(await page.locator('#dock-check [role="status"]').textContent(), /碼頭不相符/);
  await placeCard('東碼頭巡查牌', /^東碼頭\s*空$/);
  await placeCard('西碼頭巡查牌', /^西碼頭\s*空$/);
  await page.getByRole('button', { name: '保存巡查結果' }).tap();
  await closeReward(page, '範圍核對表');

  await goToStation(page, '港報局', true);
  await placeCard('居民轉傳原文', '核對來源');
  assert.equal(await page.getByRole('button', { name: '公開更正公報' }).isEnabled(), false);
  await placeCard('最新航班提醒', '更正內容');
  await placeCard('港務站修正版', '核對來源');
  await placeCard('居民轉傳原文', '保留原投稿');
  await page.getByRole('button', { name: '公開更正公報' }).tap();
  await page.getByText('成就解鎖｜港灣校訂員。居民可以回查你發布的更正公報。').waitFor();
  await closeReward(page, '更正公報');
  await page.reload();
  assert.match(await page.locator('#progress-text').textContent(), /6 \/ 6/);
  await page.getByText('成就已取得｜港灣校訂員').waitFor();
  assert.equal(await page.locator('#chapter-two-notes details:visible').count(), 3);
});
