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
    assert.equal(await page.locator('#story-counter').textContent(), '1 / 4');
    for (let step = 1; step <= 3; step++) {
      await page.locator('#story-next').click();
      assert.equal(await page.locator('#story-counter').textContent(), `${step + 1} / 4`);
      assert.equal(await page.locator(`#slide-${step}`).isVisible(), true);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#tab-0').click();
    assert.equal(await page.locator('#story-counter').textContent(), '1 / 4');
    await page.getByRole('link', { name: '開始觀測' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForURL(url + 'observatory/');
    assert.equal(await page.locator('#shortcut').isVisible(), false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.waitForFunction(() => document.querySelector('#evidence-list details') !== null);
    assert.equal(await page.locator('#cards .risk-card').count(), 5);
    // Official snapshot: every row carries a real / assumed / unknown label
    assert.equal(await page.locator('#reality-list .reality-card').count(), 5);
    const labels = await page.locator('#reality-list .reality-badge').allTextContents();
    assert.ok(labels.length >= 15 && labels.every(text => /^(真實|假設|未知)/.test(text)), labels.join('|'));
    for (const status of ['real', 'assumed', 'unknown']) {
      assert.ok(await page.locator(`#reality-list .reality-row[data-status="${status}"]`).count() > 0, status);
    }
    assert.ok(await page.locator('#evidence-list details:not(:has(a))').count() >= 1, 'unknown record without a source is listed');
    // Per-organ timeline: collapsed by default, opens with a labelled event list
    const timeline = page.locator('#reality-list .reality-card[data-organ="ncc"] .reality-timeline');
    assert.equal(await timeline.locator('ol').isVisible(), false);
    await timeline.locator('summary').click();
    assert.ok(await timeline.locator('li').count() >= 3);
    assert.ok((await timeline.locator('li .reality-badge').allTextContents()).every(text => /^(真實|假設|未知)$/.test(text)));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await capture(page, 'observatory-' + width);
    // Drill down into Risk 01 detail page (Layer 2) and return
    await page.locator('#cards .risk-card').first().locator('.card-cta').click();
    assert.equal(await page.locator('#risk-detail').isVisible(), true);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('.dtab[data-dtab="evidence"]').click();
    assert.ok(await page.locator('#detail-indicators .indicator-row').count() >= 3);
    await page.locator('#detail-back').click();
    assert.equal(await page.locator('#dashboard').isVisible(), true);
    // Switch to Constitutional Cascade Simulator & verify collapsible arithmetic tool
    await page.getByRole('link', { name: '憲政連鎖模擬' }).click();
    await page.locator('#arith-drawer summary').click();
    await page.locator('#obs').fill('2');
    assert.equal(await page.locator('#result').textContent(), '未達假設算術門檻');
    // Switch to Research & Evidence vault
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
  await page.route('**/observatory/institutions.json', route => route.fulfill({ status: 503, body: '' }));
  await page.addInitScript(() => localStorage.setItem('dre.civic-journey.chapter-one.v1', '3'));
  for (const fragment of ['dashboard', 'lab', 'research', 'status', 'about']) {
    await page.goto(url + '#' + fragment);
    await page.waitForURL(url + 'observatory/#' + fragment);
    assert.equal(await page.locator('#' + fragment).count(), 1);
  }
  assert.equal(await page.locator('#shortcut').isVisible(), true);
  await page.getByText('暫時無法讀取來源紀錄', { exact: false }).waitFor();
  await page.getByText('暫時無法讀取機關現況快照', { exact: false }).waitFor({ state: 'attached' });
  await page.getByRole('link', { name: '全國法規資料庫' }).waitFor();
  await page.locator('#shortcut').click();
  await page.waitForURL(url + 'observatory/#lab');
  await page.getByRole('link', { name: '返回首頁' }).click();
  await page.getByRole('link', { name: '繼續探索' }).waitFor();
});

test('systemic risk stress-test simulator and journey sandbox work independently across viewports', async t => {
  for (const [width, height] of [[320, 700], [390, 844], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    t.after(() => page.close());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://raw.githubusercontent.com/**', route => route.abort());
    await page.goto(url + 'observatory/#stress-lab');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `observatory overflow at ${width}`);
    assert.equal(await page.locator('#sr-output').getAttribute('data-status'), 'operational');
    assert.equal(await page.locator('#organ-topology .organ-node').count(), 4);

    // Multi-organ systemic crisis scenario (Court x CEC x NCC x Budget)
    await page.locator('#mc-scenario').selectOption('tri-organ-cascade');
    assert.equal(await page.locator('#sr-output').getAttribute('data-status'), 'systemic_crisis');
    const beforeSwap = await page.locator('#sr-result').textContent();
    await page.locator('#swap-actors').click();
    assert.equal(await page.locator('#sr-result').textContent(), beforeSwap);
    assert.match(await page.locator('#symmetry-note').textContent(), /完全對稱/);
    if (width === 1440 || width === 390) {
      await capture(page, 'stress-lab-' + width);
    }

    // Executive bypass reverse oversight risk scenario
    await page.locator('#mc-scenario').selectOption('executive-bypass');
    assert.equal(await page.locator('#sr-output').getAttribute('data-status'), 'oversight_risk');

    // Unknown Court seats returns honest unknown under baseline scenario
    await page.locator('#mc-scenario').selectOption('baseline-healthy');
    await page.locator('#unk-court').check();
    assert.equal(await page.locator('#sr-output').getAttribute('data-status'), 'unknown');
    assert.equal(await page.locator('#mc-scenario').inputValue(), 'custom');

    // Backup mechanism trade-off table has 5 paths
    await page.locator('.backup-compare summary').click();
    assert.equal(await page.locator('#sr-backup-grid .backup-item').count(), 5);
    assert.deepEqual(errors, []);
  }

  // Civic Journey Systemic Sandbox operates cleanly even when observatory is unreachable
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/observatory/**', route => route.abort());
  await page.goto(url + 'journey/lesson.html#sandbox');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sandbox overflow at 390');
  assert.equal(await page.locator('#sb-readout').getAttribute('data-status'), 'operational');
  assert.equal(await page.locator('#sb-achievement').isVisible(), false);

  const cards = page.locator('.sb-challenge');
  assert.equal(await cards.count(), 3);
  // Test scenario trigger + wrong answer feedback + correct answers across all 3 challenges
  await cards.nth(0).locator('.sb-try').click();
  assert.equal(await page.locator('#sb-readout').getAttribute('data-status'), 'cascading_risk');
  await cards.nth(0).locator('.sb-opt').nth(0).click();
  assert.match(await cards.nth(0).locator('.feedback').textContent(), /正常輪替不會失能/);
  await cards.nth(0).locator('.sb-opt').nth(1).click();

  await cards.nth(1).locator('.sb-try').click();
  assert.equal(await page.locator('#sb-readout').getAttribute('data-status'), 'oversight_risk');
  await cards.nth(1).locator('.sb-opt').nth(1).click();

  await cards.nth(2).locator('.sb-try').click();
  assert.equal(await page.locator('#sb-readout').getAttribute('data-status'), 'unknown');
  await cards.nth(2).locator('.sb-opt').nth(0).click();

  assert.equal(await page.locator('#sb-achievement').isVisible(), true);
  await page.locator('#sandbox').scrollIntoViewIfNeeded();
  await capture(page, 'sandbox-390');

  // Verify local persistence across reload
  await page.reload();
  assert.equal(await page.locator('#sb-achievement').isVisible(), true);
  assert.deepEqual(errors, []);
});

test('custom parameters stay a status hint and role swap keeps a loaded scenario', async t => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://raw.githubusercontent.com/**', route => route.abort());

  async function labSnapshot() {
    return {
      scenario: await page.locator('#mc-scenario').inputValue(),
      status: await page.locator('#sr-output').getAttribute('data-status'),
      result: await page.locator('#sr-result').textContent(),
      court: await page.locator('#mc-court').inputValue(),
      cec: await page.locator('#mc-cec').inputValue(),
      ncc: await page.locator('#mc-ncc').inputValue(),
      budget: await page.locator('#mc-budget').inputValue(),
      backup: await page.locator('#mc-backup').inputValue(),
    };
  }

  await page.goto(url + 'observatory/#stress-lab');
  await page.locator('#mc-scenario').selectOption('tri-organ-cascade');
  const preset = await labSnapshot();
  assert.equal(preset.scenario, 'tri-organ-cascade');
  assert.equal(await page.locator('#mc-scenario option[value="custom"]').isDisabled(), true);

  await assert.rejects(
    () => page.locator('#mc-scenario').selectOption('custom', { timeout: 1500 }),
    /not enabled/
  );
  assert.deepEqual(await labSnapshot(), preset);

  await page.locator('#mc-scenario').focus();
  await page.keyboard.press('End');
  const afterEnd = await labSnapshot();
  assert.notEqual(afterEnd.scenario, 'custom');
  assert.doesNotMatch(await page.locator('#mc-scenario option:checked').textContent(), /自訂參數/);
  await page.locator('#mc-scenario').selectOption('baseline-healthy');
  await page.locator('#mc-scenario').selectOption(afterEnd.scenario);
  const reapplied = await labSnapshot();
  assert.equal(reapplied.scenario, afterEnd.scenario);
  assert.equal(reapplied.result, afterEnd.result);
  assert.equal(reapplied.status, afterEnd.status);
  assert.equal(reapplied.court, afterEnd.court);
  assert.equal(reapplied.cec, afterEnd.cec);
  assert.equal(reapplied.ncc, afterEnd.ncc);
  assert.equal(reapplied.budget, afterEnd.budget);
  assert.equal(reapplied.backup, afterEnd.backup);

  await page.locator('#mc-scenario').selectOption('tri-organ-cascade');
  await page.locator('#mc-scenario').evaluate(select => {
    const hint = select.querySelector('option[value="custom"]');
    hint.disabled = false;
    select.value = 'custom';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  assert.deepEqual(await labSnapshot(), preset);
  assert.equal(await page.locator('#mc-scenario option[value="custom"]').isDisabled(), true);

  await page.locator('#mc-scenario').selectOption('baseline-healthy');
  const healthy = await labSnapshot();
  await page.locator('#mc-court').fill('8');
  const edited = await labSnapshot();
  assert.equal(edited.scenario, 'custom');
  assert.equal(await page.locator('#mc-scenario option:checked').textContent(), '自訂參數（手動調整中）');
  assert.equal(edited.court, '8');
  assert.notEqual(edited.result, healthy.result);
  assert.notEqual(edited.status, healthy.status);

  await page.locator('#mc-scenario').selectOption('cec-court-lock');
  const locked = await labSnapshot();
  assert.equal(locked.scenario, 'cec-court-lock');
  assert.equal(locked.court, '8');
  assert.equal(locked.cec, '4');
  assert.equal(await page.locator('#mc-scenario option[value="custom"]').isDisabled(), true);
  await page.locator('#swap-actors').click();
  const swappedLock = await labSnapshot();
  assert.equal(swappedLock.scenario, 'cec-court-lock');
  assert.equal(swappedLock.result, locked.result);
  assert.equal(swappedLock.status, locked.status);
  assert.equal(swappedLock.court, locked.court);
  assert.equal(swappedLock.cec, locked.cec);

  await page.goto(url + 'observatory/?loaded=risk-court#risk-court');
  assert.equal(await page.locator('#detail-title').textContent(), '憲法救濟失能風險');
  await page.locator('.dtab[data-dtab="sim"]').click();
  await page.locator('#detail-launch-sim').click();
  await page.locator('#stress-lab').waitFor();
  assert.equal(await page.locator('#swap-actors').getAttribute('aria-pressed'), 'false');
  const loaded = await labSnapshot();
  assert.equal(loaded.scenario, 'cec-court-lock');
  assert.equal(loaded.result, locked.result);
  assert.equal(loaded.status, locked.status);
  await page.locator('#swap-actors').click();
  const afterRole = await labSnapshot();
  assert.equal(await page.locator('#swap-actors').getAttribute('aria-pressed'), 'true');
  assert.equal(afterRole.scenario, 'cec-court-lock');
  assert.equal(afterRole.result, loaded.result);
  assert.equal(afterRole.status, loaded.status);
  assert.equal(afterRole.court, loaded.court);
  assert.equal(afterRole.cec, loaded.cec);
  assert.equal(afterRole.ncc, loaded.ncc);
  assert.equal(afterRole.budget, loaded.budget);
  assert.equal(afterRole.backup, loaded.backup);
  assert.deepEqual(errors, []);
});

