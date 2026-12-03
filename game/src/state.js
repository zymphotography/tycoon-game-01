// The world: everything the game remembers between frames.
// A fresh world is a bare lane, one purse of coins and nine empty pitches.

import { BUILDINGS, DAY_LENGTH, HAPPINESS_START, PLOT, START_MONEY } from './config.js';
import { makeRng } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PROFIT = 'profit';

export function slotRect(index) {
  const col = index % PLOT.cols;
  const row = Math.floor(index / PLOT.cols);
  const x = PLOT.x + col * (PLOT.slotWidth + PLOT.gapX);
  const y = PLOT.y + row * (PLOT.slotHeight + PLOT.gapY);
  // Both spellings: hit-testing reads w/h, drawing reads width/height.
  return { x, y, w: PLOT.slotWidth, h: PLOT.slotHeight, width: PLOT.slotWidth, height: PLOT.slotHeight };
}

export function buildingDef(id) {
  return BUILDINGS.find((b) => b.id === id);
}

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    screen: SCREEN_TITLE,
    money: START_MONEY,
    day: 1,
    dayClock: 0, // seconds into the current day
    dayLength: DAY_LENGTH,
    paused: false,
    speed: 1,
    muted: false,
    happiness: HAPPINESS_START,
    slots: Array.from({ length: PLOT.cols * PLOT.rows }, () => null),
    customers: [],
    staff: [],
    floaters: [],
    log: [],
    selectedSlot: -1,
    selectedBuild: 0,
    hoverSlot: -1,
    spawnTimer: 2.5,
    stats: freshStats(),
    lastReport: null,
    totalEarned: 0,
    totalServed: 0,
    bestDay: 0,
    time: 0,
  };
}

export function freshStats() {
  return {
    revenue: 0,
    upkeep: 0,
    wages: 0,
    visitors: 0,
    served: 0,
    lost: 0,
    built: 0,
  };
}

/** Put a stall of `buildingId` on slot `index`, charging its cost. Assumes the caller checked. */
export function placeBuilding(world, index, buildingId) {
  const def = buildingDef(buildingId);
  world.money -= def.cost;
  world.slots[index] = {
    type: buildingId,
    level: 1,
    busyUntil: 0,
    queue: [],
  };
  world.stats.built += 1;
  addFloater(world, slotRect(index), `-${def.cost}`, '#e4572e');
  addLog(world, `${def.name} opened on pitch ${index + 1}.`);
}

export function sellBuilding(world, index) {
  const slot = world.slots[index];
  if (!slot) return;
  const def = buildingDef(slot.type);
  const refund = Math.round(def.cost * 0.5) + (slot.level - 1) * 40;
  world.money += refund;
  world.slots[index] = null;
  world.selectedSlot = -1;
  addFloater(world, slotRect(index), `+${refund}`, '#3d9b57');
  addLog(world, `${def.name} sold for $${refund}.`);
}

export function upgradeBuilding(world, index) {
  const slot = world.slots[index];
  if (!slot) return false;
  const cost = upgradeCost(slot.level);
  if (world.money < cost) return false;
  world.money -= cost;
  slot.level += 1;
  addFloater(world, slotRect(index), `LEVEL ${slot.level}!`, '#f2a541');
  addLog(world, `${buildingDef(slot.type).name} upgraded to level ${slot.level}.`);
  return true;
}

export function upgradeCost(level) {
  // level 1 -> 2 costs 180, 2 -> 3 costs 320, 3 -> 4 costs 520
  return [0, 180, 320, 520][level] ?? 520;
}

export function hireStaff(world, roleId) {
  const role = world.staff.filter((s) => s.role === roleId).length;
  if (role >= 2) return false;
  world.staff.push({
    role: roleId,
    x: 120 + world.rng() * 600,
    y: 596 + world.rng() * 14,
    dir: world.rng() < 0.5 ? -1 : 1,
    bob: world.rng() * Math.PI * 2,
  });
  return true;
}

export function staffCount(world, roleId) {
  return world.staff.filter((s) => s.role === roleId).length;
}

export function totalAppeal(world) {
  let appeal = 0;
  for (const slot of world.slots) {
    if (slot) appeal += buildingDef(slot.type).appeal * slot.level;
  }
  return appeal;
}

export function addFloater(world, rect, text, color) {
  world.floaters.push({
    x: rect.x + rect.width / 2,
    y: rect.y + 8,
    text,
    color,
    life: 1.4,
  });
}

export function addLog(world, text) {
  world.log.unshift(text);
  if (world.log.length > 4) world.log.length = 4;
}

/** Close the day: pay upkeep and wages, count the profit, open the report. */
export function closeDay(world) {
  let upkeep = 0;
  for (const slot of world.slots) {
    if (slot) upkeep += buildingDef(slot.type).upkeep * slot.level;
  }
  let wages = 0;
  for (const member of world.staff) {
    wages += staffWage(member.role);
  }
  const rent = 25;
  const revenue = world.stats.revenue;
  const profit = revenue - upkeep - wages - rent;
  world.money += -upkeep - wages - rent;
  world.lastReport = {
    day: world.day,
    revenue,
    upkeep,
    wages,
    rent,
    profit,
    visitors: world.stats.visitors,
    served: world.stats.served,
    lost: world.stats.lost,
    built: world.stats.built,
  };
  world.bestDay = Math.max(world.bestDay, profit);
  world.totalEarned += revenue;
  world.totalServed += world.stats.served;
  world.floaters.length = 0;
  world.screen = SCREEN_PROFIT;
  world.customers.length = 0;
}

export function staffWage(roleId) {
  return { cashier: 30, promoter: 25, cleaner: 20 }[roleId] ?? 0;
}

/** Start the next morning: fresh counters, same lane, same stalls. */
export function startNextDay(world) {
  world.day += 1;
  world.dayClock = 0;
  world.stats = freshStats();
  world.screen = SCREEN_PLAY;
  world.spawnTimer = 2;
  addLog(world, `Day ${world.day} — the lane opens again.`);
}
