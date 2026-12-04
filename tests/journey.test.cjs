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
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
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


const stations = ['點名桌', '更正臺', '收訊臺', '潮口告示亭', '防波堤巡查點', '港報局'];
const items = ['點名表', '簽認版', '查證章', '公告時間線', '範圍核對表', '更正公報'];

async function activate(locator, touch) {
  if (touch) await locator.tap();
  else await locator.press('Enter');
}

async function solve(lesson, index, touch) {
  const use = locator => activate(locator, touch);
  const button = name => lesson.getByRole('button', { name, exact: true });
  async function place(card, target) {
    await use(lesson.getByRole('button', { name: card }));
    await use(lesson.getByRole('button', { name: target }));
  }
  await lesson.locator('#station-dialog').waitFor();
  assert.equal(await lesson.locator('#station-title').textContent(), stations[index]);
  if (index === 0) {
    const seats = lesson.locator('#original-seats button');
    await use(seats.first());
    await use(seats.first());
    assert.match(await lesson.locator('#roster-status').textContent(), /已核對 1 個/);
    for (const seat of await seats.all()) await use(seat);
    assert.match(await lesson.locator('#roster-status').textContent(), /已核對 4 個/);
    await use(button('4 人'));
    assert.match(await lesson.locator('#ruler-feedback').textContent(), /標記太低/);
    await use(button('6 人'));
    assert.equal(await lesson.locator('#stamp-original').isEnabled(), false);
    await use(button('5 人'));
    assert.match(await lesson.locator('#ruler-feedback').textContent(), /四人，未達門檻/);
    await use(lesson.locator('#stamp-original'));
  } else if (index === 1) {
    const correct = button('放到第 7 席');
    await use(correct);
    assert.match(await lesson.locator('#comparison').textContent(), /先拿起/);
    await use(lesson.locator('#signed-slip'));
    await use(button('放到第 8 席'));
    assert.match(await lesson.locator('#comparison').textContent(), /席號不相符/);
    assert.equal(await lesson.locator('#stamp-revision').isEnabled(), false);
    await use(correct);
    assert.equal(await correct.getAttribute('aria-pressed'), 'true');
    assert.equal(await lesson.locator('#original-count').textContent(), '4 人');
    assert.equal(await lesson.locator('#revision-count').textContent(), '5 人');
    await use(lesson.locator('#stamp-revision'));
  } else if (index === 2) {
    assert.equal(await lesson.locator('#incoming').isVisible(), false);
    await use(button('接收訊號'));
    const verified = lesson.locator('[data-file="verified"]');
    for (const source of ['rumor', 'old-rule']) {
      await use(lesson.locator('[data-source="' + source + '"]'));
      await use(verified);
      assert.match(await lesson.locator('#filing-feedback').textContent(), /無法證明本案/);
      assert.equal(await lesson.locator('#file-case').isEnabled(), false);
      await use(lesson.locator('[data-file="' + source + '"]'));
    }
    assert.equal(await verified.locator('span').textContent(), '空');
    assert.match(await lesson.locator('#filing-feedback').textContent(), /規則、適用分母與原始出席紀錄/);
    await use(lesson.locator('#file-case'));
  } else if (index === 3) {
    await place('4/14 · 轉傳截圖', '① 最早');
    assert.match(await lesson.locator('#publication-timeline [role="status"]').textContent(), /轉傳日和原公告日/);
    assert.equal(await button('收錄公告時間線').isEnabled(), false);
    await place('4/12 · 原公告', '① 最早');
    await place('4/13 · 修正公告', '② 其次');
    await place('4/14 · 轉傳截圖', '③ 最晚');
    await use(button('收錄公告時間線'));
  } else if (index === 4) {
    await place('東碼頭巡查牌', /^西碼頭\s*空$/);
    assert.match(await lesson.locator('#dock-check [role="status"]').textContent(), /碼頭不相符/);
    assert.equal(await button('保存巡查結果').isEnabled(), false);
    await place('東碼頭巡查牌', /^東碼頭\s*空$/);
    await place('西碼頭巡查牌', /^西碼頭\s*空$/);
    await use(button('保存巡查結果'));
  } else if (index === 5) {
    await place('居民轉傳原文', '核對來源');
    assert.equal(await button('公開更正公報').isEnabled(), false);
    await place('最新航班提醒', '更正內容');
    await place('港務站修正版', '核對來源');
    await place('居民轉傳原文', '保留原投稿');
    await use(button('公開更正公報'));
  }
  await lesson.locator('#reward-title').waitFor();
  assert.match(await lesson.locator('#reward-title').textContent(), new RegExp(items[index]));
  await use(button('繼續探索'));
}

function lessonButton(page, i) {
  return page.locator('[data-lesson="' + i + '"]');
}

for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
  test('accessible six-station learning and evidence flow at ' + width + '×' + height, async t => {
    const touch = width < 768;
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'reduce' });
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      const reject = async () => { throw new Error('Unavailable'); };
      Object.defineProperty(navigator, 'share', { value: reject });
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: reject } });
    });
    await page.goto(url + 'journey/lesson.html');
    await page.locator('#evidence-records article').first().waitFor();
    assert.equal(await page.locator('#evidence-records article').count(), 4);
    assert.match(await page.locator('#evidence').textContent(), /10 名出席委員/);
    for (let index = 0; index < stations.length; index++) {
      if (index < stations.length - 1) assert.equal(await lessonButton(page, index + 1).isEnabled(), false);
      await activate(lessonButton(page, index), touch);
      await noOverflow(page);
      if (index === 0 || index === 3) await capture(page, 'evidence-trial-' + index + '-' + width, false);
      await solve(page, index, touch);
      await page.reload();
      assert.equal(await page.evaluate(() => localStorage.getItem('dre.civic-journey.harbor.v2')), String(index + 1));
      assert.equal(await page.locator('[data-note="' + index + '"]').isVisible(), true);
    }
    assert.equal(await page.locator('#field-notes details:visible').count(), 3);
    assert.equal(await page.locator('#chapter-two-notes details:visible').count(), 3);
    await activate(page.locator('[data-note="1"] summary'), touch);
    await activate(page.getByRole('link', { name: '閱讀真實會議紀錄更正規則' }), touch);
    assert.equal(new URL(page.url()).hash, '#cec-meeting-rules-corrections');
    await activate(page.locator('.share summary'), touch);
    await activate(page.locator('#share'), touch);
    const card = page.getByLabel('選取以下文字，手動複製');
    assert.match(await card.inputValue(), /虛構會議/);
    assert.match(await card.inputValue(), /democratic-risk-engine\/journey\//);
    await activate(lessonButton(page, 0), touch);
    await solve(page, 0, touch);
    assert.equal(await page.evaluate(() => localStorage.getItem('dre.civic-journey.harbor.v2')), '6');
    assert.deepEqual(errors, []);
  });
}

test('chapter-one save migrates to chapter two and survives re-entry', async t => {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.goto(url + 'journey/lesson.html');
  await page.evaluate(() => localStorage.setItem('dre.civic-journey.chapter-one.v1', '3'));
  await page.reload();
  assert.equal(await lessonButton(page, 3).isEnabled(), true);
  assert.equal(await lessonButton(page, 4).isEnabled(), false);
  assert.equal(await page.locator('#field-notes details:visible').count(), 3);
  await activate(lessonButton(page, 3), false);
  await solve(page, 3, false);
  await page.reload();
  assert.equal(await lessonButton(page, 4).isEnabled(), true);
  assert.equal(await lessonButton(page, 5).isEnabled(), false);
});

test('no WebGL, storage or evidence service still permits keyboard learning', async t => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  t.after(() => page.close());
  await page.route('**/evidence.json', route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); }
    });
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(url + 'journey/');
  await page.waitForURL('**/journey/lesson.html');
  await activate(lessonButton(page, 0), false);
  await solve(page, 0, false);
  assert.equal(await lessonButton(page, 1).isEnabled(), true);
  assert.match(await page.locator('#save-status').textContent(), /無法|暫存|本次/);
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  assert.match(await page.getByRole('link', { name: '全國法規資料庫' }).getAttribute('href'), /law\.moj\.gov\.tw/);
});

for (const touch of [true, false]) {
  test('Ocean Flow island encounters complete both chapters via ' + (touch ? 'touch' : 'keyboard'), async t => {
    const viewport = touch ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const page = await browser.newPage({ viewport, hasTouch: touch, reducedMotion: 'reduce' });
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/observatory/**', route => route.abort());
    await page.goto(url + 'journey/');
    await activate(page.locator('#title .start'), touch);
    for (let line = 0; line < 2; line++) {
      await page.locator('#dialog.show').waitFor();
      if (touch) await page.touchscreen.tap(viewport.width / 2, viewport.height / 2);
      else await page.keyboard.press('Enter');
    }
    await page.locator('#hud.play').waitFor();
    for (let index = 0; index < stations.length; index++) {
      await activate(page.locator('#mapBtn'), touch);
      await activate(page.locator('#bigmap .navgo'), touch);
      const action = page.locator('#act.show button');
      await action.waitFor();
      assert.match(await page.locator('#act p').textContent(), new RegExp(stations[index]));
      await activate(action, touch);
      await solve(page.frameLocator('#dre-lesson-frame'), index, touch);
      await page.locator('#dre-lesson-frame').waitFor({ state: 'detached' });
      assert.equal(await page.evaluate(() => localStorage.getItem('dre.civic-journey.harbor.v2')), String(index + 1));
      if (index === 2 || index === 5) await capture(page, 'chapter-breakthrough-' + index + '-' + viewport.width, false);
    }
    await page.goto(url + 'journey/lesson.html#book');
    assert.equal(await page.locator('#unlocked').isVisible(), true);
    assert.equal(await page.locator('#second-achievement').isVisible(), true);
    assert.deepEqual(errors, []);
  });
}
