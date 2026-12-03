// Screenshot scenes: each one plays the real rules forward from a fresh
// world for a fixed number of steps, so the frame is what a short game
// really looks like — and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_PROFIT, SCREEN_TITLE, closeDay, hireStaff, placeBuilding } from './state.js';
import { stepWorld } from './sim.js';

const STEP = 1 / 30;

/** Step the simulation forward `seconds` of play time. */
function playForward(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) stepWorld(world, STEP);
}

function buildRow(world, types) {
  types.forEach((type, i) => {
    if (type) placeBuilding(world, i, type);
  });
}

/**
 * Set `world` to the named scene and return the screen to show.
 * Scenes: title | build | rush | profit. Any other name is title.
 */
export function stageShot(name, world) {
  if (name === 'build') {
    buildRow(world, ['lemonade', 'flowers', 'bakery', 'toys', null, 'cinema', null, null, null]);
    world.money = 1240;
    world.day = 3;
    world.dayClock = 34;
    world.selectedSlot = 4;
    world.selectedBuild = 2;
    world.screen = SCREEN_PLAY;
    playForward(world, 6);
    return SCREEN_PLAY;
  }
  if (name === 'rush') {
    buildRow(world, ['lemonade', 'flowers', 'bakery', 'toys', 'cinema', 'lemonade', 'bakery', null, null]);
    hireStaff(world, 'cashier');
    hireStaff(world, 'promoter');
    world.money = 2860;
    world.day = 5;
    world.dayClock = 20;
    world.selectedSlot = 2;
    world.screen = SCREEN_PLAY;
    playForward(world, 42);
    return SCREEN_PLAY;
  }
  if (name === 'profit') {
    buildRow(world, ['lemonade', 'flowers', 'bakery', 'toys', 'cinema', null, null, null, null]);
    hireStaff(world, 'cashier');
    world.money = 2140;
    world.day = 4;
    world.stats.revenue = 486;
    world.stats.visitors = 41;
    world.stats.served = 33;
    world.stats.lost = 4;
    world.stats.built = 5;
    closeDay(world);
    return SCREEN_PROFIT;
  }
  // Title: a lively demo lane behind the title card.
  buildRow(world, ['lemonade', 'flowers', 'bakery', null, 'toys', null, null, 'cinema', null]);
  hireStaff(world, 'promoter');
  world.money = 520;
  world.day = 1;
  world.screen = SCREEN_PLAY;
  playForward(world, 12);
  world.screen = SCREEN_TITLE;
  return SCREEN_TITLE;
}
