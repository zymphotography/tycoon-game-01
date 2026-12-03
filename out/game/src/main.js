// Maple Lane Market Tycoon — entry point.
// Owns the canvas, the frame loop and the wiring between input, simulation
// and rendering. The game runs at a fixed logical size of 1280×720 and the
// canvas is scaled to fit the browser window, so it looks the same on any
// desktop screen. `?shot=title|build|rush|profit&seed=7` stages one fixed
// scene for screenshots instead of starting a fresh game.

import { VIEW } from './config.js';
import { createWorld } from './state.js';
import { stepWorld } from './sim.js';
import { drawWorld } from './render.js';
import { drawHud, drawLog, drawProfit, drawSidebar, drawTitle } from './panels.js';
import { handleClick, handleKey, hoverSlotAt } from './input.js';
import { stageShot } from './shots.js';
import { sounds } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 7) || 7;

const world = createWorld(seed);
let demoWorld = null;

// The title screen shows a busy demo lane behind its card; a real game
// starts bare, with one purse and nine empty pitches.
if (shotName) {
  stageShot(shotName, world);
} else {
  demoWorld = createWorld(seed + 101);
  stageShot('title', demoWorld);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('click', (event) => {
  const point = toLogical(event);
  handleClick(world, point.x, point.y);
  announce();
});
canvas.addEventListener('mousemove', (event) => {
  const point = toLogical(event);
  world.hoverSlot = world.screen === 'play' ? hoverSlotAt(world, point.x, point.y) : -1;
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(world, event.key);
  announce();
});
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  if (!status) return;
  status.textContent =
    world.screen === 'title'
      ? 'Maple Lane Market Tycoon. Press Enter to open your market.'
      : world.screen === 'profit'
        ? `Day ${world.lastReport.day} report: profit ${world.lastReport.profit} coins. Press Enter for the next day.`
        : `Day ${world.day}, $${Math.floor(world.money)}, ${world.stats.served} customers served.`;
}

function render() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.screen === 'title') {
    drawWorld(ctx, demoWorld ?? world);
    drawTitle(ctx, world);
    return;
  }
  drawWorld(ctx, world);
  drawHud(ctx, world);
  drawSidebar(ctx, world);
  drawLog(ctx, world);
  if (world.screen === 'profit') drawProfit(ctx, world);
}

let last = performance.now();
let shotReadyAt = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  stepWorld(world, dt * world.speed);
  if (demoWorld) stepWorld(demoWorld, dt);
  render();
  if (shotName && !window.__shotReady) {
    // Let the scene settle for a moment, then flag it for the camera.
    if (!shotReadyAt) shotReadyAt = now + 900;
    if (now >= shotReadyAt) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
sounds.unlock();
