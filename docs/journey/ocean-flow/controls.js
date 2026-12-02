// Adapted from seasu/ocean-flow src/main.js at 5c8e40a.
// DRE supplies pointer capture, viewport bounds and destination handling.
import { clamp, lerp } from './math.js';

export function stickVector(dx, dy, radius) {
  const length = Math.hypot(dx, dy);
  if (length < radius * .15) return [0, 0];
  if (length > radius) {
    dx *= radius / length;
    dy *= radius / length;
  }
  return [dx / radius, dy / radius];
}

export function turnCamera(camera, dx, dy) {
  camera.yaw -= dx * .008;
  camera.pitch = clamp(camera.pitch + dy * .005, .32, 1.25);
}

export function cameraDirection(camera, right, down) {
  const fx = Math.sin(camera.yaw), fz = Math.cos(camera.yaw);
  return [-fx * down - fz * right, -fz * down + fx * right];
}

export function walkingPose(pose, dx, dz, speed, dt) {
  const want = Math.atan2(dx, dz);
  const difference = want - pose.yaw;
  if (speed > .1) {
    pose.yaw += Math.atan2(Math.sin(difference), Math.cos(difference)) * Math.min(1, dt * 14);
  }
  pose.move = lerp(pose.move, Math.min(1, speed / 6), 1 - Math.exp(-dt * 10));
  pose.phase += speed * dt * 1.6;
}

export function followCamera(camera, x, z, aspect, dt) {
  const k = 1 - Math.exp(-dt * 10);
  camera.tx = camera.tx === undefined ? x : lerp(camera.tx, x, k);
  camera.tz = camera.tz === undefined ? z : lerp(camera.tz, z, k);
  const target = [camera.tx, 1.6, camera.tz];
  const portrait = aspect < 1;
  const distance = portrait ? 11 : 9;
  const cos = Math.cos(camera.pitch), sin = Math.sin(camera.pitch);
  const eye = [
    target[0] - Math.sin(camera.yaw) * cos * distance,
    target[1] + sin * distance,
    target[2] - Math.cos(camera.yaw) * cos * distance
  ];
  return { eye, target, fov: (portrait ? 68 : 55) * Math.PI / 180 };
}
