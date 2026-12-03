// Input: mouse clicks and keyboard, mapped from screen pixels onto the
// game's logical 1280×720 board, then onto the panel rectangles and pitches.

import { BUILDINGS, STAFF } from './config.js';
import {
  BTN,
  NEXT_DAY_BUTTON,
  SELECTED_PANEL,
  START_BUTTON,
  buildCardRect,
  staffRowRect,
} from './panels.js';
import {
  SCREEN_PLAY,
  SCREEN_PROFIT,
  SCREEN_TITLE,
  closeDay,
  hireStaff,
  placeBuilding,
  sellBuilding,
  slotRect,
  startNextDay,
  upgradeBuilding,
} from './state.js';
import { canAfford } from './sim.js';
import { sounds } from './sound.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function clickBuildCard(world, index) {
  world.selectedBuild = index;
  sounds.click(world.muted);
}

function clickSlot(world, index) {
  const slot = world.slots[index];
  if (!slot) {
    const def = BUILDINGS[world.selectedBuild];
    if (world.money >= def.cost) {
      placeBuilding(world, index, def.id);
      sounds.build(world.muted);
      world.selectedSlot = index;
    } else {
      sounds.sad(world.muted);
    }
    return;
  }
  world.selectedSlot = world.selectedSlot === index ? -1 : index;
  sounds.click(world.muted);
}

function clickStaff(world, index) {
  const role = STAFF[index];
  if (world.staff.filter((s) => s.role === role.id).length >= 2) return;
  if (world.money < role.wage) {
    sounds.sad(world.muted);
    return;
  }
  world.money -= role.wage;
  hireStaff(world, role.id);
  sounds.build(world.muted);
}

function clickSelectedPanel(world, x, y) {
  const slot = world.selectedSlot >= 0 ? world.slots[world.selectedSlot] : null;
  if (!slot) return;
  const panel = SELECTED_PANEL;
  const upRect = { x: panel.x + panel.w - 190, y: panel.y + 12, w: 88, h: 38 };
  const sellRect = { x: panel.x + panel.w - 94, y: panel.y + 12, w: 82, h: 38 };
  if (inside(upRect, x, y)) {
    if (upgradeBuilding(world, world.selectedSlot)) sounds.build(world.muted);
    else sounds.sad(world.muted);
  } else if (inside(sellRect, x, y)) {
    sellBuilding(world, world.selectedSlot);
    sounds.coin(world.muted);
  }
}

/** Handle one click at logical coordinates `x`, `y`. */
export function handleClick(world, x, y) {
  sounds.unlock();
  if (world.screen === SCREEN_TITLE) {
    if (inside(START_BUTTON, x, y)) {
      world.screen = SCREEN_PLAY;
      sounds.bell(world.muted);
    }
    return;
  }
  if (world.screen === SCREEN_PROFIT) {
    if (inside(NEXT_DAY_BUTTON, x, y)) {
      startNextDay(world);
      sounds.click(world.muted);
    }
    return;
  }
  if (inside(BTN.endDay, x, y)) {
    closeDay(world);
    sounds.bell(world.muted);
    return;
  }
  if (inside(BTN.pause, x, y)) {
    world.paused = !world.paused;
    sounds.click(world.muted);
    return;
  }
  if (inside(BTN.speed, x, y)) {
    world.speed = world.speed === 1 ? 2 : 1;
    sounds.click(world.muted);
    return;
  }
  if (inside(BTN.sound, x, y)) {
    world.muted = !world.muted;
    sounds.click(world.muted);
    return;
  }
  for (let i = 0; i < BUILDINGS.length; i += 1) {
    if (inside(buildCardRect(i), x, y)) {
      clickBuildCard(world, i);
      return;
    }
  }
  for (let i = 0; i < STAFF.length; i += 1) {
    if (inside(staffRowRect(i), x, y)) {
      clickStaff(world, i);
      return;
    }
  }
  if (inside(SELECTED_PANEL, x, y)) {
    clickSelectedPanel(world, x, y);
    return;
  }
  for (let i = 0; i < world.slots.length; i += 1) {
    if (inside(slotRect(i), x, y)) {
      clickSlot(world, i);
      return;
    }
  }
  world.selectedSlot = -1;
}

/** Handle one key press. Returns true when the key did something. */
export function handleKey(world, key) {
  sounds.unlock();
  if (key === 'Enter' && world.screen === SCREEN_TITLE) {
    world.screen = SCREEN_PLAY;
    sounds.bell(world.muted);
    return true;
  }
  if (key === 'Enter' && world.screen === SCREEN_PROFIT) {
    startNextDay(world);
    sounds.click(world.muted);
    return true;
  }
  if (world.screen !== SCREEN_PLAY) return false;
  if (key >= '1' && key <= '5') {
    world.selectedBuild = Number(key) - 1;
    sounds.click(world.muted);
    return true;
  }
  if (key === ' ') {
    world.paused = !world.paused;
    return true;
  }
  if (key === 'n' || key === 'N') {
    closeDay(world);
    sounds.bell(world.muted);
    return true;
  }
  if (key === 'm' || key === 'M') {
    world.muted = !world.muted;
    return true;
  }
  if (key === 'f' || key === 'F') {
    world.speed = world.speed === 1 ? 2 : 1;
    return true;
  }
  if (key === 'Escape') {
    world.selectedSlot = -1;
    return true;
  }
  return false;
}

/** Which pitch, if any, the pointer is over at logical `x`, `y`. */
export function hoverSlotAt(world, x, y) {
  for (let i = 0; i < world.slots.length; i += 1) {
    if (inside(slotRect(i), x, y)) return i;
  }
  return -1;
}

export function canAffordNow(world, buildingId) {
  return canAfford(world, buildingId);
}
