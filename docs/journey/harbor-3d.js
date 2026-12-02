import { Builder, Renderer } from './ocean-flow/gl.js';
import { M, hex, rng } from './ocean-flow/math.js';
import { liuPal, XI2, drawAvatar2 } from './ocean-flow/avatar2.js';
import { beastMesh } from './ocean-flow/world.js';
import { cameraDirection, followCamera, turnCamera, walkingPose } from './ocean-flow/controls.js';

const unit = 24;
const colors = Object.fromEntries(Object.entries({
  grass: '#649859', brightGrass: '#6fa362', sand: '#d9c292', stone: '#b0a89d',
  soil: '#8d785a', tree: '#487d45', leaf: '#76a958', trunk: '#70513c',
  pier: '#9e774e', wall: '#e4c59d', window: '#f6d081', white: '#e9e4d4',
  lantern: '#ffd775', mint: '#90dfbe', faded: '#8c9896', blue: '#83d9f4'
}).map(([name, value]) => [name, hex(value)]));

function inPolygon(x, y, path) {
  let inside = false;
  for (let i = 0, j = path.length - 1; i < path.length; j = i++) {
    const [xi, yi] = path[i], [xj, yj] = path[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function nearRoad(x, y, roads) {
  return roads.some(path => path.slice(1).some(([bx, by], i) => {
    const [ax, ay] = path[i], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy) < 24;
  }));
}

function harborMesh({ coast, roads, buildings, stops, entrance, size, stationCount }) {
  const mesh = new Builder();
  const land = (x, z) => inPolygon((x + .5) * unit, (z + .5) * unit, coast);
  const plazas = [...stops.slice(0, stationCount), entrance];
  const edges = [[1, 0, 4], [-1, 0, 8], [0, 1, 16], [0, -1, 32]];
  for (let z = 0; z < Math.ceil(size.height / unit); z++) {
    for (let x = 0; x < Math.ceil(size.width / unit); x++) {
      if (!land(x, z)) continue;
      const px = (x + .5) * unit, pz = (z + .5) * unit;
      const side = edges.reduce((faces, [dx, dz, face]) => land(x + dx, z + dz) ? faces : faces | face, 0);
      const plaza = plazas.some(p => Math.hypot(px - p.x, pz - p.y) < 55);
      const color = side ? colors.sand : plaza || nearRoad(px, pz, roads)
        ? colors.stone : ((x * 31 + z * 13) % 7 < 2 ? colors.brightGrass : colors.grass);
      mesh.box(x, -1, z, 1, 1, 1, color, 0, side | 1, colors.soil);
    }
  }

  for (const [px, pz, roof] of buildings) {
    const x = px / unit, z = pz / unit;
    mesh.cbox(x, .8, z, 2.4, 1.6, 1.7, colors.wall);
    mesh.cbox(x, 1.7, z, 2.65, .24, 1.95, hex(roof));
    mesh.cbox(x, 1.9, z, 2.25, .2, 1.4, hex(roof));
    mesh.cbox(x, .4, z + .86, .57, .8, .045, colors.pier);
    for (const offset of [-.7, .7]) mesh.cbox(x + offset, .94, z + .87, .42, .4, .045, colors.window, .4);
  }

  const random = rng(214);
  for (let index = 0; index < 55; index++) {
    const px = 105 + random() * 890, pz = 105 + random() * 478;
    if (!inPolygon(px, pz, coast) || nearRoad(px, pz, roads) ||
        [...stops, ...plazas].some(p => Math.hypot(p.x - px, p.y - pz) < 80) ||
        buildings.some(([x, z]) => Math.hypot(x - px, z - pz) < 44)) continue;
    const x = px / unit, z = pz / unit;
    mesh.cbox(x, .63, z, .22, 1.26, .24, colors.trunk);
    mesh.cbox(x, 1.35, z, .95, .68, 1, colors.tree);
    mesh.cbox(x - .07, 1.76, z, .65, .45, .66, colors.leaf);
  }

  for (const px of [470, 535, 833, 947]) {
    const x = px / unit, z = 640 / unit;
    mesh.cbox(x, -.06, z, 1.15, .15, 2.6, colors.pier);
    for (const side of [-.5, .5]) {
      mesh.cbox(x + side, -.5, z - .8, .15, 1.3, .15, colors.trunk);
      mesh.cbox(x + side, -.5, z + .8, .15, 1.3, .15, colors.trunk);
    }
  }
  const lighthouse = stops.find(stop => stop.name === '舊燈塔');
  const lx = lighthouse.x / unit, lz = lighthouse.y / unit - 1.65;
  mesh.cbox(lx, 1.35, lz, .95, 2.7, .95, colors.white);
  mesh.cbox(lx, 2.8, lz, 1.16, .22, 1.16, colors.stone);
  mesh.cbox(lx, 3.14, lz, .82, .5, .82, colors.lantern, 1);
  mesh.cbox(lx, 3.49, lz, 1, .2, 1, colors.pier);
  return mesh;
}

function oceanMesh(r, coast) {
  function waterAxis(start, end, axis) {
    const shoreline = coast.map(point => point[axis] / unit);
    const near = Math.floor(Math.min(...shoreline) / 8) * 8 - 8;
    const far = Math.ceil(Math.max(...shoreline) / 8) * 8 + 8;
    const positions = [];
    for (let point = start; point <= end; point += point >= near && point < far ? 2 : 8) {
      positions.push(point);
    }
    return positions;
  }

  // Keep the original wave resolution at the shore and use larger tiles out at sea.
  const xs = waterAxis(-64, 112, 0), zs = waterAxis(-64, 96, 1);
  const data = [];
  for (let row = 1; row < zs.length; row++) {
    for (let col = 1; col < xs.length; col++) {
      const x = xs[col - 1], z = zs[row - 1], nextX = xs[col], nextZ = zs[row];
      for (const [px, pz] of [[x, z], [x, nextZ], [nextX, nextZ], [x, z], [nextX, nextZ], [nextX, z]]) {
        data.push(px, pz, inPolygon(px * unit, pz * unit, coast) ? 0.2 : 5);
      }
    }
  }
  return r.waterMesh(new Float32Array(data));
}

const env = {
  fog: hex('#cce2e9'), skyTop: hex('#639fce'), fogR: [33, 80],
  light: [.46, .81, .36], sun: [.63, .61, .55], amb: [.54, .58, .66],
  glow: colors.lantern, pulse: [0, 0, 0, 0], spirit: 0, sense: 0,
  shallow: hex('#60c4cb'), deep: hex('#377aab'), waterLevel: -.45, current: [-1000, 0, 0]
};

export function createHarborView(canvas, layout) {
  // Full-window scenes can otherwise exceed eight million pixels on a HiDPI desktop.
  const renderer = new Renderer(canvas, { maxPixels: 1_500_000, antialias: false });
  const terrain = renderer.mesh(harborMesh(layout));
  const water = oceanMesh(renderer, layout.coast);
  const identity = M.ident();
  const camera = { yaw: Math.PI, pitch: .68 };
  const pose = { yaw: Math.PI, move: 0, phase: 0 };
  const beasts = layout.stops.map(stop => stop.beast ? renderer.mesh(beastMesh(stop.beast)) : null);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let matrix, view, aspect;
  let last = null;

  function render(pointer, progress, width, height, seconds, snap) {
    if (!width || !height) return false;
    renderer.resize(width, height);
    aspect = width / height;
    const time = motion.matches ? 0 : performance.now() / 1000;
    const x = pointer.x / unit, z = pointer.y / unit;
    if (!last || snap) {
      camera.tx = x;
      camera.tz = z;
      pose.move = 0;
    }
    const dx = last ? (pointer.x - last.x) / unit : 0;
    const dz = last ? (pointer.y - last.y) / unit : 0;
    const moving = !snap && Math.hypot(dx, dz) > .001;
    if (moving) walkingPose(pose, dx, dz, Math.hypot(dx, dz) / seconds, seconds);
    else pose.move = 0;
    last = { ...pointer };
    if (motion.matches || Math.hypot(x - camera.tx, z - camera.tz) < .01) {
      camera.tx = x;
      camera.tz = z;
    }
    view = followCamera(camera, x, z, aspect, seconds);
    const { eye, target, fov } = view;
    matrix = M.mul(M.persp(fov, aspect, .1, 130), M.lookAt(eye, target, [0, 1, 0]));
    renderer.begin(matrix, eye, { ...env, time, horizon: Math.tan(camera.pitch) / Math.tan(fov / 2) });
    renderer.blend(0);
    renderer.draw(terrain, identity, [1, 1, 1], 0, 1, 1);
    for (const [index, stop] of layout.stops.entries()) {
      const px = stop.x / unit, pz = stop.y / unit;
      const color = index < progress ? colors.mint : index === progress ? colors.lantern
        : index >= layout.stationCount ? colors.blue : colors.faded;
      if (beasts[index]) {
        const model = M.ident();
        M.translate(model, px, .27, pz);
        M.rotY(model, Math.PI);
        renderer.box(px, .13, pz, 2.3, .26, 2.1, colors.stone);
        renderer.draw(beasts[index], model);
        renderer.box(px, 2.45 + Math.sin(time * 2) * .14, pz, .36, .36, .36, color, .9, 1, time);
      } else if (index === layout.stationCount) {
        drawAvatar2(renderer, XI2, px, 0, pz, 0, { t: time, phase: 0, move: 0, wave: true }, 0, { head: 'phones' });
      } else {
        renderer.box(px, .65, pz, .15, 1.3, .15, colors.trunk);
        renderer.box(px, 1.46, pz, .88, .51, .18, colors.window, .3);
      }
    }
    const look = { head: 'phones', realm: Math.min(progress, 4) };
    drawAvatar2(renderer, liuPal(look), x, 0, z, pose.yaw,
      { t: time, phase: pose.phase, move: motion.matches ? 0 : pose.move }, 0, look);
    renderer.drawWater(water, { ...env, time });
    return !motion.matches && (moving || camera.tx !== x || camera.tz !== z);
  }

  return {
    render,
    direction: (x, y) => cameraDirection(camera, x, y),
    turn: (dx, dy) => turnCamera(camera, dx, dy),
    project(stop, height) {
      return matrix && M.project(matrix, stop.x / unit, height, stop.y / unit);
    },
    groundAt(x, y) {
      if (!view) return null;
      const h = Math.tan(view.fov / 2), sx = (2 * x - 1) * h * aspect, sy = (1 - 2 * y) * h;
      const c = Math.cos(camera.pitch), s = Math.sin(camera.pitch);
      const f = c + sy * s, rayY = -s + sy * c;
      if (rayY >= -.02) return null;
      const [dx, dz] = cameraDirection(camera, sx, -f);
      const t = -view.eye[1] / rayY;
      return { x: (view.eye[0] + t * dx) * unit, y: (view.eye[2] + t * dz) * unit };
    }
  };
}
