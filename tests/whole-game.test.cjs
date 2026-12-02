const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const formats = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json',
};
async function serve(t, base) {
  const server = http.createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = path.resolve(base, '.' + pathname, pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(base + path.sep)) return response.writeHead(404).end();
    try {
      const data = await fs.readFile(file);
      response.setHeader('Content-Type', formats[path.extname(file)] || 'application/octet-stream');
      response.end(data);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => (server.close(resolve), server.closeAllConnections())));
  return 'http://127.0.0.1:' + server.address().port;
}

async function capture(page, name) {
  const folder = process.env.DRE_SCREENSHOT_DIR;
  if (folder) {
    await fs.mkdir(folder, { recursive: true });
    await page.screenshot({ path: path.join(folder, name + '.jpg'), quality: 76 });
  }
}

async function gesture(page, session, from, to, observe) {
  const send = (type, point) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: point ? [{ x: point[0], y: point[1] }] : [],
  });
  await send('touchStart', from);
  await send('touchMove', to);
  try { await observe(); } finally { await send('touchEnd'); }
}

const versions = [['dre', path.resolve(__dirname, '../docs/journey')]];
if (process.env.DRE_OCEAN_BASELINE_DIR) {
  versions.unshift(['original', path.resolve(process.env.DRE_OCEAN_BASELINE_DIR)]);
}
for (const [version, base] of versions) {
  test(version + ' whole-game virtual exploration', async t => {
    const server = await serve(t, base);
    const browser = await chromium.launch({
      executablePath: process.env.DRE_CHROMIUM_PATH || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    t.after(() => browser.close());
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      const mobile = width === 390;
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      // Observe the actual camera matrix sent to WebGL without changing the game state.
      await page.addInitScript(() => {
        const gl = WebGLRenderingContext.prototype;
        const locations = new WeakSet();
        const lookup = gl.getUniformLocation, upload = gl.uniformMatrix4fv;
        gl.getUniformLocation = function(program, name) {
          const result = lookup.call(this, program, name);
          if (result && name === 'uVP' && this.canvas.id === 'c') locations.add(result);
          return result;
        };
        gl.uniformMatrix4fv = function(location, transpose, values) {
          if (locations.has(location)) window.cameraMatrix = Array.from(values).join(',');
          return upload.call(this, location, transpose, values);
        };
      });
      await page.goto(server + '/?nofilm');
      await page.waitForFunction(() => typeof window.cameraMatrix === 'string');
      const prefix = version + '-' + width + '-';
      await capture(page, prefix + 'entry');
      const start = page.locator(version === 'original' ? '#title .spirit' : '#title .start');
      await start.click();
      await page.evaluate(() => document.activeElement?.blur?.());
      await page.waitForFunction(() => document.querySelector('#dialog.show') && Number(getComputedStyle(document.querySelector('#title')).opacity) < .05);
      await capture(page, prefix + 'dialogue');
      for (let line = 0; line < 20 && await page.locator('#dialog.show').count(); line++) {
        if (!mobile) await page.keyboard.press('Enter');
        else if (await page.locator('#dialog.em').count()) {
          const box = await page.locator('#dialog small').boundingBox();
          assert.ok(box, 'expected emphasis dialog confirmation pill');
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        } else await page.touchscreen.tap(width / 2, height / 2);
      }
      await page.locator('#hud.play').waitFor();
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#dialog')).opacity) < .05);
      await capture(page, prefix + 'world');
      if (mobile) {
        const input = await page.context().newCDPSession(page);
        await gesture(page, input, [80, 600], [80, 545], async () => {
          await page.locator('#stick.on').waitFor();
          await capture(page, prefix + 'joystick');
        });
        const before = await page.evaluate(() => window.cameraMatrix);
        await gesture(page, input, [270, 565], [350, 560], () =>
          page.waitForFunction(old => window.cameraMatrix !== old, before));
      } else {
        for (const key of ['w', 'ArrowLeft']) {
          const before = await page.evaluate(() => window.cameraMatrix);
          await page.keyboard.down(key);
          await page.waitForFunction(old => window.cameraMatrix !== old, before);
          await page.keyboard.up(key);
        }
      }
      if (version === 'dre') {
        assert.equal(await page.locator('#near.show').count(), 0);
        assert.match(await page.locator('#qi').textContent(), /進度 0\/6/);
      }
      await page.locator('#menuBtn').click();
      await page.locator('#settings:not([hidden])').waitFor();
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#settings')).opacity) > .95);
      if (version === 'dre') {
        assert.match(await page.locator('#howBtn').textContent(), /民主修煉之旅怎麼玩/);
      }
      const toggle = page.locator('#soundT');
      const muted = await toggle.getAttribute('aria-checked');
      await toggle.click();
      assert.notEqual(await toggle.getAttribute('aria-checked'), muted);
      await capture(page, prefix + 'settings');
      await page.locator('#settings .xbtn').click();
      await page.locator('#meBtn').click();
      if (version === 'dre') {
        const gridText = await page.locator('#meGrid').textContent();
        assert.match(gridText, /完成試煉/);
        assert.doesNotMatch(gridText, /淨化守門獸|城市故事/);
      }
      await page.locator('#itemsBtn').click();
      await page.locator('#items:not([hidden])').waitFor();
      await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('#items')).opacity) > .95);
      await capture(page, prefix + 'collection');
      if (version === 'dre') {
        await page.locator('#items .xbtn').click();
        await page.locator('#me .xbtn').click();
        await page.locator('#dexBtn').click();
        await page.locator('#dex.show').waitFor();
        const dexText = await page.locator('#dex').textContent();
        assert.match(dexText, /查證圖鑑/);
        assert.match(dexText, /第一章・失落的一席/);
        assert.doesNotMatch(dexText, /台灣之美|四獸靈門/);
        await page.locator('#dexClose').click();
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  });
}
