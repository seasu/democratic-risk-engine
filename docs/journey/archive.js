'use strict';

// The native game entry stays independent of WebGL availability.
let stickVector = (x, y, radius) => {
  const length = Math.hypot(x, y);
  const scale = Math.max(radius, length);
  return length < radius * .15 ? [0, 0] : [x / scale, y / scale];
};
import('./ocean-flow/controls.js').then(module => { stickVector = module.stickVector; }).catch(() => {});

function createArchive({ scene, onInteract }) {
  const game = scene.closest('.game');
  const world = scene.querySelector('#world');
  const markerLayer = scene.querySelector('#scene-markers');
  const canvas3d = scene.querySelector('#harbor-3d');
  const viewToggle = game.querySelector('#view-toggle');
  let view = null;
  let active3D = false;
  let drag = null;
  let dragged = false;
  const walker = scene.querySelector('#walker');
  const spots = Array.from(scene.querySelectorAll('[data-station]'));
  const guideSpot = scene.querySelector('#guide-spot');
  const landmarkSpots = Array.from(scene.querySelectorAll('[data-landmark]'));
  const markers = [...spots, guideSpot, ...landmarkSpots];
  const markerMargins = new Map();
  const stops = [...archiveStations, archiveGuide, ...harborLandmarks];
  const joystick = scene.querySelector('#joystick');
  joystick.classList.toggle('touch-input', navigator.maxTouchPoints > 0);
  const waypoint = game.querySelector('#waypoint');
  const gameMenu = game.querySelector('#game-menu');
  const locationName = game.querySelector('#location-name');
  const objective = game.querySelector('#objective');
  const minimapPlayer = scene.querySelector('#minimap-player');
  const pointer = { ...harborEntrance };
  const camera = { x: 0, y: 0 };
  const keys = new Map();
  const pendingDirections = new Set();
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
  let cameraDirty = false;
  let cameraSettling = false;

  world.style.width = harborSize.width + 'px';
  world.style.height = harborSize.height + 'px';
  markerLayer.style.width = world.style.width;
  markerLayer.style.height = world.style.height;

  function place(element, { x, y }) {
    element.style.left = x / harborSize.width * 100 + '%';
    element.style.top = y / harborSize.height * 100 + '%';
  }

  function moveCamera(width, height) {
    if (active3D) {
      for (const [index, marker] of markers.entries()) {
        const stop = stops[index];
        const point = view.project(stop, stop.beast ? 3 : index === archiveStations.length ? 2.6 : 2.2);
        const visible = point && point[0] > .035 && point[0] < .965 && point[1] > .06 && point[1] < .91;
        marker.style.visibility = visible ? '' : 'hidden';
        if (visible) {
          const margin = markerMargins.get(marker) ?? 8;
          const x = Math.min(width - margin, Math.max(margin, point[0] * width));
          marker.style.transform = 'translate(' + x + 'px, ' + point[1] * height + 'px) translate(-50%, -50%)';
        }
        marker.tabIndex = visible && isAvailable(index) ? 0 : -1;
      }
      return;
    }
    const edgeX = harborSize.width - width, edgeY = harborSize.height - height;
    camera.x = edgeX < 0 ? edgeX / 2 : Math.min(edgeX, Math.max(0, pointer.x - width / 2));
    camera.y = edgeY < 0 ? edgeY / 2 : Math.min(edgeY, Math.max(0, pointer.y - height / 2));
    world.style.transform = 'translate(' + -camera.x + 'px, ' + -camera.y + 'px)';
    markerLayer.style.transform = world.style.transform;
    for (const [index, marker] of markers.entries()) {
      const stop = stops[index];
      const visible = stop.x > camera.x + 42 && stop.x < camera.x + width - 42 &&
        stop.y - 49 > camera.y + 22 && stop.y - 49 < camera.y + height - 22;
      marker.tabIndex = visible && isAvailable(index) ? 0 : -1;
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

  function reposition(seconds = .016, snap = false) {
    const width = scene.clientWidth, height = scene.clientHeight;
    cameraSettling = active3D && view.render(pointer, progress, width, height, seconds, snap);
    place(walker, pointer);
    place(minimapPlayer, pointer);
    moveCamera(width, height);
    const name = pointer.x > 745 ? '海岬步道' : pointer.y < 300 ? '石階廣場'
      : pointer.x < 360 ? '檔案街' : '潮汐碼頭';
    if (locationName.textContent !== name) locationName.textContent = name;
  }

  function move(x, y) {
    const nextX = Math.min(harborBounds.right, Math.max(harborBounds.left, x));
    const nextY = Math.min(harborBounds.bottom, Math.max(harborBounds.top, y));
    const moved = nextX !== pointer.x || nextY !== pointer.y;
    pointer.x = nextX;
    pointer.y = nextY;
    return moved;
  }

  function update(now) {
    frame = 0;
    const seconds = previous ? Math.min((now - previous) / 1000, .064) : .016;
    previous = now;
    let dx = steering?.x ?? 0;
    let dy = steering?.y ?? 0;
    for (const direction of new Set([...keys.values(), ...pendingDirections])) {
      dx += vectors[direction][0];
      dy += vectors[direction][1];
    }
    pendingDirections.clear();
    if (active3D && !target) [dx, dy] = view.direction(dx, dy);
    if (target) {
      dx = target.x - pointer.x;
      dy = target.y - pointer.y;
    }
    const distance = Math.hypot(dx, dy);
    const speed = 248 * seconds;
    let moved = false;
    if (distance > 0) {
      const step = target ? Math.min(distance, speed) : speed * Math.min(1, distance);
      moved = move(pointer.x + dx / distance * step, pointer.y + dy / distance * step);
      if (moved) walker.classList.toggle('left', dx < -0.1);
    }
    if (moved || cameraDirty || cameraSettling) reposition(seconds);
    cameraDirty = false;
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
    walker.classList.toggle('walking', moved && Boolean(target || keys.size || steering));
    if (target || keys.size || steering || cameraSettling) queue();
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
    pendingDirections.clear();
    steering = null;
    joystick.style.removeProperty('--stick-x');
    joystick.style.removeProperty('--stick-y');
    joystick.style.removeProperty('--origin-x');
    joystick.style.removeProperty('--origin-y');
  }

  function stop() {
    resetInputs();
    drag = null;
    target = null;
    cameraDirty = false;
    cameraSettling = false;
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
    if (!isAvailable(index) || target?.event === index || document.querySelector('dialog[open]')) return;
    const { x, y } = stops[index];
    goTo(x, y, index);
  }

  // A touch after camera pointer capture can end without a synthesized click.
  function handleDestination(button, activate) {
    let touchId = null;
    button.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') touchId = event.pointerId;
    });
    button.addEventListener('pointerup', event => {
      if (event.pointerId !== touchId) return;
      touchId = null;
      if (document.elementFromPoint(event.clientX, event.clientY)?.closest('button') === button) activate();
    });
    button.addEventListener('pointercancel', () => { touchId = null; });
    button.addEventListener('click', activate);
  }

  for (const [index, marker] of markers.entries()) {
    const { x, y } = stops[index];
    place(marker, { x, y: y - 49 });
    handleDestination(marker, () => goToEvent(index));
  }
  place(scene.querySelector('#archivist'), { x: archiveGuide.x, y: archiveGuide.y - 8 });
  handleDestination(waypoint, () => goToEvent(Math.min(progress, archiveStations.length)));

  scene.addEventListener('click', event => {
    if (dragged || event.target.closest('.spot, .joystick, .minimap')) return;
    const bounds = scene.getBoundingClientRect();
    const x = event.clientX - bounds.left - scene.clientLeft;
    const y = event.clientY - bounds.top - scene.clientTop;
    if (active3D) {
      const point = view.groundAt(x / scene.clientWidth, y / scene.clientHeight);
      if (point) goTo(point.x, point.y);
    } else {
      goTo(x + camera.x, y + camera.y);
    }
  });

  scene.addEventListener('pointerdown', event => {
    if (drag && drag.id !== event.pointerId) return;
    dragged = false;
    if (event.target.closest('.spot, .joystick')) return;
    const bounds = scene.getBoundingClientRect();
    const isLeft = event.clientX < bounds.left + scene.clientWidth / 2;
    if (isLeft && event.pointerType === 'touch') {
      drag = { mode: 'stick', id: event.pointerId, x: event.clientX, y: event.clientY };
    } else if (!isLeft && active3D) {
      drag = { mode: 'camera', id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  scene.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 7) return;
    if (!dragged) {
      dragged = true;
      scene.setPointerCapture(event.pointerId);
    }
    if (drag.mode === 'stick') {
      const bounds = scene.getBoundingClientRect();
      joystick.style.setProperty('--origin-x', drag.x - bounds.left + 'px');
      joystick.style.setProperty('--origin-y', drag.y - bounds.top + 'px');
      target = null;
      const [x, y] = stickVector(dx, dy, 56);
      steering = { id: event.pointerId, x, y };
      joystick.style.setProperty('--stick-x', x * 29 + 'px');
      joystick.style.setProperty('--stick-y', y * 29 + 'px');
      queue();
    } else {
      view.turn(dx, dy);
      drag.x = event.clientX;
      drag.y = event.clientY;
      cameraDirty = true;
      queue();
    }
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    scene.addEventListener(event, release => {
      if (drag?.id !== release.pointerId) return;
      if (drag.mode === 'stick') resetInputs();
      drag = null;
    });
  }

  function steer(event) {
    const bounds = joystick.getBoundingClientRect();
    const radius = bounds.width * .33;
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    const [dx, dy] = stickVector(x, y, radius);
    steering = { id: event.pointerId, x: dx, y: dy };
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
        game.hidden || gameMenu.open || document.querySelector('dialog[open]')) return;
    const startingMovement = event.target === document.body && direction &&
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
    if (event.repeat) return;
    if (startingMovement) scene.focus({ preventScroll: true });
    target = null;
    keys.set(event.code || key, direction);
    pendingDirections.add(direction);
    queue();
  });
  document.addEventListener('keyup', event => keys.delete(event.code || event.key.toLowerCase()));
  game.addEventListener('focusout', event => {
    if (!game.contains(event.relatedTarget)) stop();
  });
  window.addEventListener('blur', stop);
  gameMenu.addEventListener('toggle', () => {
    if (gameMenu.open) stop();
  });
  const viewportObserver = new ResizeObserver(entries => {
    for (const { target, borderBoxSize } of entries) {
      if (target !== scene) markerMargins.set(target, (borderBoxSize?.[0]?.inlineSize ?? target.offsetWidth) / 2 + 8);
    }
    reposition();
  });
  viewportObserver.observe(scene);
  for (const marker of markers) viewportObserver.observe(marker, { box: 'border-box' });

  // A WebGL context is optional; the same events and map remain playable in 2D.
  function display3D(enabled) {
    active3D = enabled;
    scene.classList.toggle('scene-3d', enabled);
    scene.dataset.view = enabled ? '3d' : '2d';
    canvas3d.hidden = !enabled;
    world.hidden = enabled;
    viewToggle.setAttribute('aria-pressed', String(!enabled));
    viewToggle.textContent = enabled ? '切換 2D 地圖' : '切換 3D 地圖';
    markerLayer.style.width = enabled ? '100%' : world.style.width;
    markerLayer.style.height = enabled ? '100%' : world.style.height;
    markerLayer.style.transform = '';
    for (const [index, marker] of markers.entries()) {
      marker.style.transform = '';
      marker.style.visibility = '';
      if (enabled) {
        marker.style.left = '0';
        marker.style.top = '0';
      } else {
        const { x, y } = stops[index];
        place(marker, { x, y: y - 49 });
      }
    }
    reposition(.016, true);
  }

  viewToggle.addEventListener('click', () => display3D(!active3D));
  canvas3d.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    display3D(false);
    viewToggle.hidden = true;
  });

  import('./harbor-3d.js').then(({ createHarborView }) => {
    const initialize = () => {
      try {
        view = createHarborView(canvas3d, {
          stops, stationCount: archiveStations.length, coast: harborCoast,
          roads: harborRoads, buildings: harborBuildings, entrance: harborEntrance, size: harborSize
        });
        viewToggle.hidden = false;
        display3D(true);
      } catch {
        viewToggle.hidden = true;
        display3D(false);
      }
    };
    initialize();
    canvas3d.addEventListener('webglcontextrestored', initialize);
  }).catch(() => display3D(false));

  return {
    returnToEntrance() {
      stop();
      latched = -1;
      visited.clear();
      move(harborEntrance.x, harborEntrance.y);
      reposition(.016, true);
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
      if (active3D) {
        const point = view.project(archiveStations[index], 2.7);
        if (point) {
          burst.style.left = point[0] * 100 + '%';
          burst.style.top = point[1] * 100 + '%';
        }
        scene.append(burst);
      } else world.append(burst);
      setTimeout(() => burst.remove(), 900);
    }
  };
}
