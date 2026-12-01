'use strict';

function createArchive({ scene, onInteract }) {
  const game = scene.closest('.game');
  const world = scene.querySelector('#world');
  const walker = scene.querySelector('#walker');
  const spots = Array.from(scene.querySelectorAll('[data-station]'));
  const guideSpot = scene.querySelector('#guide-spot');
  const landmarkSpots = Array.from(scene.querySelectorAll('[data-landmark]'));
  const markers = [...spots, guideSpot, ...landmarkSpots];
  const stops = [...archiveStations, archiveGuide, ...harborLandmarks];
  const joystick = scene.querySelector('#joystick');
  joystick.classList.toggle('touch-input', navigator.maxTouchPoints > 0);
  const waypoint = game.querySelector('#waypoint');
  const locationName = game.querySelector('#location-name');
  const objective = game.querySelector('#objective');
  const minimapPlayer = scene.querySelector('#minimap-player');
  const pointer = { ...harborEntrance };
  const camera = { x: 0, y: 0 };
  const keys = new Map();
  const visited = new Set();
  const vectors = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const keyDirections = {
    arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
    arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right'
  };
  const eventRadius = 28;
  let target = null;
  let frame = 0;
  let previous = 0;
  let progress = 0;
  let latched = -1;
  let steering = null;

  world.style.width = harborSize.width + 'px';
  world.style.height = harborSize.height + 'px';

  function place(element, { x, y }) {
    element.style.left = x / harborSize.width * 100 + '%';
    element.style.top = y / harborSize.height * 100 + '%';
  }

  function moveCamera() {
    const width = scene.clientWidth;
    const height = scene.clientHeight;
    camera.x = Math.min(Math.max(0, harborSize.width - width), Math.max(0, pointer.x - width / 2));
    camera.y = Math.min(Math.max(0, harborSize.height - height), Math.max(0, pointer.y - height / 2));
    world.style.transform = 'translate(' + -camera.x + 'px, ' + -camera.y + 'px)';
    for (const [index, marker] of markers.entries()) {
      const { x, y } = stops[index];
      const onScreen = x > camera.x + 42 && x < camera.x + width - 42 &&
        y - 49 > camera.y + 22 && y - 49 < camera.y + height - 22;
      marker.tabIndex = onScreen && isAvailable(index) ? 0 : -1;
    }
  }

  function isAvailable(index) {
    return index >= 0 && (index >= archiveStations.length || index <= progress);
  }

  function distanceTo(index) {
    const stop = stops[index];
    return Math.hypot(pointer.x - stop.x, pointer.y - stop.y);
  }

  function nearestEvent() {
    return stops.findIndex((_, index) => isAvailable(index) && distanceTo(index) < eventRadius);
  }

  function reposition() {
    place(walker, pointer);
    place(minimapPlayer, pointer);
    moveCamera();
    const name = pointer.x > 745 ? '海岬步道' : pointer.y < 300 ? '石階廣場'
      : pointer.x < 360 ? '檔案街' : '潮汐碼頭';
    if (locationName.textContent !== name) locationName.textContent = name;
  }

  function move(x, y) {
    pointer.x = Math.min(harborBounds.right, Math.max(harborBounds.left, x));
    pointer.y = Math.min(harborBounds.bottom, Math.max(harborBounds.top, y));
    reposition();
  }

  function update(now) {
    frame = 0;
    const seconds = previous ? Math.min((now - previous) / 1000, 0.042) : 0.016;
    previous = now;
    let dx = steering?.x ?? 0;
    let dy = steering?.y ?? 0;
    for (const direction of new Set(keys.values())) {
      dx += vectors[direction][0];
      dy += vectors[direction][1];
    }
    if (target) {
      dx = target.x - pointer.x;
      dy = target.y - pointer.y;
    }
    const distance = Math.hypot(dx, dy);
    const speed = 248 * seconds;
    if (distance > 0) {
      const step = target ? Math.min(distance, speed) : speed * Math.min(1, distance);
      walker.classList.toggle('left', dx < -0.1);
      move(pointer.x + dx / distance * step, pointer.y + dy / distance * step);
    }
    if (latched >= 0 && distanceTo(latched) > eventRadius + 9) latched = -1;
    if (target && distance <= speed) {
      const arrived = target.event;
      target = null;
      if (isAvailable(arrived)) {
        openEvent(arrived);
        return;
      }
    }
    const event = nearestEvent();
    const automatic = event >= archiveStations.length ? !visited.has(event) : event === progress;
    if ((!target || target.event === -1) && distance > 0 && event >= 0 && event !== latched && automatic) {
      openEvent(event);
      return;
    }
    walker.classList.toggle('walking', Boolean(target || keys.size || steering) && distance > 0);
    if (target || keys.size || steering) queue();
    else previous = 0;
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function goTo(x, y, event = -1) {
    resetInputs();
    target = {
      x: Math.min(harborBounds.right, Math.max(harborBounds.left, x)),
      y: Math.min(harborBounds.bottom, Math.max(harborBounds.top, y)),
      event
    };
    queue();
  }

  function resetInputs() {
    keys.clear();
    steering = null;
    joystick.style.removeProperty('--stick-x');
    joystick.style.removeProperty('--stick-y');
  }

  function stop() {
    resetInputs();
    target = null;
    previous = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    walker.classList.remove('walking');
  }

  function openEvent(index) {
    stop();
    latched = index;
    if (index >= archiveStations.length) visited.add(index);
    onInteract(index);
  }

  function goToEvent(index) {
    if (!isAvailable(index)) return;
    const { x, y } = stops[index];
    goTo(x, y, index);
  }

  for (const [index, marker] of markers.entries()) {
    const { x, y } = stops[index];
    place(marker, { x, y: y - 49 });
    marker.addEventListener('click', () => goToEvent(index));
  }
  place(scene.querySelector('#archivist'), { x: archiveGuide.x, y: archiveGuide.y - 8 });
  waypoint.addEventListener('click', () => goToEvent(progress < archiveStations.length ? progress : archiveStations.length));

  scene.addEventListener('click', event => {
    if (event.target.closest('.spot, .joystick, .minimap')) return;
    const bounds = scene.getBoundingClientRect();
    goTo(event.clientX - bounds.left - scene.clientLeft + camera.x,
      event.clientY - bounds.top - scene.clientTop + camera.y);
  });

  function steer(event) {
    const bounds = joystick.getBoundingClientRect();
    const radius = bounds.width * .33;
    const dx = (event.clientX - bounds.left - bounds.width / 2) / radius;
    const dy = (event.clientY - bounds.top - bounds.height / 2) / radius;
    const strength = Math.hypot(dx, dy);
    const scale = Math.max(1, strength);
    steering = { id: event.pointerId, x: strength < .15 ? 0 : dx / scale,
      y: strength < .15 ? 0 : dy / scale };
    joystick.style.setProperty('--stick-x', steering.x * radius + 'px');
    joystick.style.setProperty('--stick-y', steering.y * radius + 'px');
    queue();
  }

  joystick.addEventListener('pointerdown', event => {
    if (steering) return;
    event.preventDefault();
    joystick.setPointerCapture(event.pointerId);
    target = null;
    steer(event);
  });
  joystick.addEventListener('pointermove', event => {
    if (steering?.id === event.pointerId) steer(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    joystick.addEventListener(type, event => {
      if (steering?.id === event.pointerId) resetInputs();
    });
  }

  document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    const direction = keyDirections[key];
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey ||
        game.hidden || document.querySelector('dialog[open]')) return;
    const startingMovement = event.target === document.body && direction && key.length === 1 &&
      ['', '#main', '#trail'].includes(location.hash);
    if (!game.contains(event.target) && !startingMovement) return;
    if (key === 'e' && !event.repeat) {
      const nearby = nearestEvent();
      if (nearby >= 0) {
        event.preventDefault();
        openEvent(nearby);
      }
    }
    if (!direction) return;
    event.preventDefault();
    if (startingMovement) scene.focus({ preventScroll: true });
    target = null;
    keys.set(event.code || key, direction);
    queue();
  });
  document.addEventListener('keyup', event => keys.delete(event.code || event.key.toLowerCase()));
  game.addEventListener('focusout', event => {
    if (!game.contains(event.relatedTarget)) stop();
  });
  window.addEventListener('blur', stop);
  new ResizeObserver(moveCamera).observe(scene);

  return {
    returnToEntrance() {
      stop();
      latched = -1;
      visited.clear();
      move(harborEntrance.x, harborEntrance.y);
    },
    setProgress(value) {
      progress = value;
      scene.classList.toggle('map-fallback', !paintHarbor(scene.querySelector('#map'), progress));
      paintHarbor(scene.querySelector('#minimap'), progress);
      for (const [index, spot] of spots.entries()) {
        const state = index < progress ? '已收集' : index === progress ? '可探索' : '尚未開啟';
        spot.setAttribute('aria-disabled', String(index > progress));
        spot.setAttribute('aria-label', archiveStations[index].name + '，' + state);
        spot.firstElementChild.textContent = index < progress ? '✓' : index === progress ? '!' : '○';
        spot.classList.toggle('active', index === progress);
        spot.classList.toggle('collected', index < progress);
      }
      const next = archiveStations[progress];
      objective.textContent = next?.guidance ?? '線索已收齊。港灣還有見聞可以探索。';
      waypoint.textContent = next ? '前往' + next.name : '回找檔案員';
      reposition();
    },
    celebrate(index) {
      const burst = document.createElement('span');
      burst.className = 'burst';
      burst.setAttribute('aria-hidden', 'true');
      burst.textContent = '✦';
      place(burst, archiveStations[index]);
      world.append(burst);
      setTimeout(() => burst.remove(), 900);
    }
  };
}
