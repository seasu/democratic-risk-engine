'use strict';

const archiveSize = { width: 520, height: 320 };
const archiveGuide = { name: '檔案員', x: 119, y: 252 };
const archiveStations = [
  { name: '點名桌', item: '點名表', x: 115, y: 152, guidance: '到點名桌找回第一張會議紀錄。' },
  { name: '更正臺', item: '簽認版', x: 377, y: 152, guidance: '到更正臺比對簽認版，追查少掉的那一席。' },
  { name: '收訊臺', item: '查證章', x: 390, y: 237, guidance: '到收訊臺處理剛傳來的新消息。' }
];

function paintArchive(canvas, progress) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const { width, height } = archiveSize;
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function glow(x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 1, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    box(x - radius, y - radius, radius * 2, radius * 2, light);
  }

  box(0, 0, width, height, '#102420');
  box(16, 67, 488, 234, '#233d33');
  for (let y = 66; y < 300; y += 14) {
    box(17, y, 486, 1, '#67817033');
    for (let x = 33 + (y % 28 ? 24 : 0); x < 493; x += 49) {
      box(x, y, 1, 13, '#67817028');
      box(x + 5, y + 4, 17, 1, '#ccd8a813');
    }
  }
  box(16, 12, 488, 55, '#29483e');
  box(16, 12, 488, 5, '#608978');
  box(16, 60, 488, 7, '#112c25');
  box(16, 67, 488, 3, '#6b8870');
  box(13, 70, 6, 232, '#416253');
  box(501, 70, 6, 232, '#416253');
  box(16, 301, 488, 3, '#72907a');

  for (const x of [168, 223, 278]) {
    box(x, 22, 49, 35, '#112924');
    box(x + 3, 25, 43, 29, '#336860');
    box(x + 5, 46, 38, 6, '#749284');
    box(x + 22, 25, 3, 29, '#172f29');
    box(x + 3, 41, 43, 2, '#172f29');
  }
  for (const x of [37, 347, 414]) {
    box(x + 3, 61, 52, 6, '#142724');
    box(x, 21, 52, 40, '#382e25');
    box(x + 3, 24, 46, 31, '#142a24');
    for (let spine = 0; spine < 7; spine++) {
      const hue = ['#9c7448', '#607c60', '#c0a367', '#775749'][spine % 4];
      box(x + 5 + spine * 6, 29 - spine % 4, 4, 11 + spine % 4, hue);
      box(x + 6 + spine * 6, 45, 3, 8, hue);
    }
    box(x + 1, 40, 50, 3, '#705841');
    box(x, 55, 52, 5, '#937250');
  }

  box(192, 88, 132, 190, '#142f29');
  box(196, 92, 124, 182, '#3b5a45');
  ctx.strokeStyle = '#9aa577';
  ctx.strokeRect(200, 96, 116, 174);
  for (let y = 112; y < 254; y += 32) {
    ctx.strokeStyle = '#819a6c85';
    ctx.beginPath();
    ctx.moveTo(258, y - 8);
    ctx.lineTo(268, y);
    ctx.lineTo(258, y + 8);
    ctx.lineTo(248, y);
    ctx.closePath();
    ctx.stroke();
  }
  box(222, 293, 72, 12, '#101e1a');
  box(232, 298, 52, 7, '#8e7950');

  for (const [i, station] of archiveStations.entries()) {
    const { x, y } = station;
    glow(x, y - 25, 73, i <= progress ? '#efbb5a45' : '#8ead8919');
    ellipse(x, y - 9, 51, 12, '#0e211baa');
    box(x - 39, y - 46, 78, 34, '#4f3d2b');
    box(x - 41, y - 50, 82, 29, '#9b764b');
    box(x - 38, y - 48, 76, 2, '#d1ab70');
    box(x - 39, y - 22, 78, 9, '#674a32');
    if (i === 2) {
      box(x - 14, y - 45, 31, 19, '#1e332d');
      box(x - 9, y - 41, 15, 8, i <= progress ? '#94dfab' : '#55806a');
      box(x + 9, y - 42, 4, 4, '#dcc07f');
      box(x + 11, y - 55, 2, 12, '#cabe97');
    } else {
      box(x - 14, y - 46, 24, 19, '#d4bb80');
      box(x - 10, y - 43, 23, 16, '#eee0b9');
      for (let line = 0; line < 3; line++) box(x - 7, y - 40 + line * 4, 14 - line * 2, 1, '#a29164');
      ellipse(x + 24, y - 38, 6, 4, i === 1 ? '#943c30' : '#35453b');
    }
    if (i < progress) ellipse(x, y - 28, 4, 3, '#a9e2b7');
  }
  return true;
}

function createArchive({ scene, onInteract }) {
  const canvas = scene.querySelector('canvas');
  const walker = scene.querySelector('.walker');
  const spots = Array.from(scene.querySelectorAll('[data-station]'));
  const guideSpot = scene.querySelector('#guide-spot');
  const game = scene.closest('.game');
  const interact = game.querySelector('#interact');
  const objective = game.querySelector('#objective');
  const pointer = { x: 258, y: 268 };
  const size = archiveSize;
  const keys = new Set();
  const vectors = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const keyDirections = {
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right'
  };
  let target = null;
  let frame = 0;
  let previous = 0;
  let progress = 0;
  let nearby = -1;

  function place(element, { x, y }) {
    element.style.left = x / size.width * 100 + '%';
    element.style.top = y / size.height * 100 + '%';
  }

  function locate() {
    const index = archiveStations.findIndex(station => Math.hypot(pointer.x - station.x, pointer.y - station.y) < 23);
    const guideNearby = Math.hypot(pointer.x - archiveGuide.x, pointer.y - archiveGuide.y) < 23;
    nearby = index >= 0 && index <= progress ? index : guideNearby ? archiveStations.length : -1;
    interact.setAttribute('aria-disabled', String(nearby < 0));
    const active = archiveStations[progress];
    const message = nearby >= 0
      ? '已到' + (archiveStations[nearby] ?? archiveGuide).name + '旁，按「互動」查看。'
      : active?.guidance ?? '線索已收齊。可以重查紀錄，或前往個人觀測台。';
    if (objective.textContent !== message) objective.textContent = message;
    for (const [i, spot] of spots.entries()) spot.classList.toggle('nearby', i === nearby);
    guideSpot.classList.toggle('nearby', guideNearby);
  }

  function move(x, y) {
    pointer.x = Math.min(479, Math.max(41, x));
    pointer.y = Math.min(284, Math.max(151, y));
    place(walker, pointer);
    locate();
  }

  function update(now) {
    frame = 0;
    const seconds = previous ? Math.min((now - previous) / 1000, 0.042) : 0.016;
    previous = now;
    let dx = 0;
    let dy = 0;
    for (const direction of keys) {
      dx += vectors[direction][0];
      dy += vectors[direction][1];
    }
    if (target && keys.size === 0) {
      dx = target.x - pointer.x;
      dy = target.y - pointer.y;
    }
    const distance = Math.hypot(dx, dy);
    if (distance > 0) {
      const step = target ? Math.min(distance, seconds * 245) : seconds * 245;
      walker.classList.toggle('left', dx < -0.1);
      move(pointer.x + dx / distance * step, pointer.y + dy / distance * step);
      if (target && distance <= step) target = null;
    }
    walker.classList.toggle('walking', Boolean(target || keys.size));
    if (target || keys.size) queue();
    else previous = 0;
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function goTo(x, y) {
    keys.clear();
    target = { x: Math.min(479, Math.max(41, x)), y: Math.min(284, Math.max(151, y)) };
    queue();
  }

  function stop() {
    keys.clear();
    target = null;
    previous = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    walker.classList.remove('walking');
  }

  function tryInteract() {
    if (nearby < 0) return;
    stop();
    onInteract(nearby);
  }

  for (const [i, spot] of spots.entries()) {
    const { x, y } = archiveStations[i];
    place(spot, { x, y: y - 54 });
    spot.addEventListener('click', () => {
      if (i <= progress) goTo(x, y);
    });
  }
  place(guideSpot, { x: archiveGuide.x, y: archiveGuide.y - 45 });
  place(scene.querySelector('#archivist'), { x: archiveGuide.x, y: archiveGuide.y - 11 });
  guideSpot.addEventListener('click', () => goTo(archiveGuide.x, archiveGuide.y));

  scene.addEventListener('click', event => {
    if (event.target.closest('.spot')) return;
    const bounds = scene.getBoundingClientRect();
    goTo((event.clientX - bounds.left) / bounds.width * size.width,
      (event.clientY - bounds.top) / bounds.height * size.height);
  });
  function movementKey(event) {
    const key = event.key.toLowerCase();
    const direction = keyDirections[key];
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
    const inGame = game.contains(event.target);
    const startingMovement = event.target === document.body && direction && key.length === 1 &&
      ['', '#main', '#trail'].includes(location.hash) && !document.querySelector('dialog[open]');
    if (!inGame && !startingMovement) return;
    if (key === 'e') {
      event.preventDefault();
      if (!event.repeat) tryInteract();
    }
    if (!direction) return;
    event.preventDefault();
    if (startingMovement) scene.focus({ preventScroll: true });
    target = null;
    keys.add(direction);
    queue();
  }
  document.addEventListener('keydown', movementKey);
  game.addEventListener('keyup', event => {
    keys.delete(keyDirections[event.key.toLowerCase()]);
  });
  game.addEventListener('focusout', event => {
    if (!game.contains(event.relatedTarget)) stop();
  });
  window.addEventListener('blur', stop);
  for (const button of game.querySelectorAll('[data-direction]')) {
    const direction = button.dataset.direction;
    button.addEventListener('pointerdown', event => {
      button.setPointerCapture(event.pointerId);
      target = null;
      keys.add(direction);
      const [dx, dy] = vectors[direction];
      move(pointer.x + dx * 6, pointer.y + dy * 6);
      queue();
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(eventName, () => keys.delete(direction));
    }
    // A click without a prior pointerdown supports keyboard, assistive switches,
    // and synthetic activation without requiring a held control.
    button.addEventListener('click', event => {
      if (event.detail !== 0) return;
      const [dx, dy] = vectors[direction];
      goTo(pointer.x + dx * 22, pointer.y + dy * 22);
    });
  }
  interact.addEventListener('click', tryInteract);

  return {
    returnToEntrance() {
      stop();
      move(258, 268);
    },
    setProgress(value) {
      progress = value;
      scene.classList.toggle('map-fallback', !paintArchive(canvas, value));
      for (const [index, spot] of spots.entries()) {
        const state = index < progress ? '已收集' : index === progress ? '可探索' : '尚未開啟';
        spot.setAttribute('aria-disabled', String(index > progress));
        spot.setAttribute('aria-label', archiveStations[index].name + '，' + state);
        spot.firstElementChild.textContent = index < progress ? '✓' : index === progress ? '!' : '○';
        spot.classList.toggle('active', index === progress);
        spot.classList.toggle('collected', index < progress);
      }
      place(walker, pointer);
      locate();
    },
    celebrate(index) {
      const burst = document.createElement('span');
      burst.className = 'burst';
      burst.setAttribute('aria-hidden', 'true');
      burst.textContent = '✦';
      place(burst, archiveStations[index]);
      scene.append(burst);
      setTimeout(() => burst.remove(), 900);
    }
  };
}
