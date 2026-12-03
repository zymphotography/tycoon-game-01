// The simulation: shoppers arrive, queue, pay and leave; the day ticks on.
// Customers are little walkers on the road. Each one wants one stall, waits
// in its queue, pays at the counter, then strolls off happy — or storms off
// when the queue is full or their patience runs out.

import { BUILDINGS, MAX_LEVEL, PLOT, QUEUE_PATIENCE, ROAD } from './config.js';
import { buildingDef, closeDay, slotRect, staffCount, totalAppeal } from './state.js';
import { pick, range, whole } from './rng.js';

const SHIRT_COLORS = ['#e4572e', '#2f6fb2', '#3d9b57', '#f2a541', '#9b7ede', '#e86a92', '#5aa9e6', '#f7c948'];
const SKIN_TONES = ['#f2c89b', '#e8b07e', '#c98d5f', '#8d5a3b', '#f7d7b0'];

function openStalls(world) {
  const open = [];
  world.slots.forEach((slot, index) => {
    if (slot) open.push({ slot, index, def: buildingDef(slot.type) });
  });
  return open;
}

/** How often a new passer-by appears: busier lanes draw a bigger crowd. */
function spawnGap(world) {
  const appeal = totalAppeal(world);
  const base = appeal === 0 ? 9 : Math.max(1.6, 7.5 - appeal * 0.85);
  const promoter = staffCount(world, 'promoter');
  return base / (1 + 0.45 * promoter);
}

function spawnCustomer(world) {
  const open = openStalls(world);
  const fromLeft = world.rng() < 0.5;
  const customer = {
    x: fromLeft ? -24 : 900,
    y: ROAD.y + 18 + world.rng() * 30,
    dir: fromLeft ? 1 : -1,
    speed: range(world.rng, 34, 58),
    shirt: pick(world.rng, SHIRT_COLORS),
    skin: pick(world.rng, SKIN_TONES),
    state: 'walk', // walk | toQueue | queue | served | leave | angry
    target: -1,
    queuePos: 0,
    wait: 0,
    serve: 0,
    paid: 0,
    bob: world.rng() * Math.PI * 2,
  };
  if (open.length > 0 && world.rng() < 0.82) {
    const choice = pick(world.rng, open);
    if (choice.slot.queue.length < choice.def.queue) {
      customer.target = choice.index;
      customer.state = 'toQueue';
      choice.slot.queue.push(customer);
    }
  }
  world.customers.push(customer);
  world.stats.visitors += 1;
}

function queueSpot(world, customer) {
  const rect = slotRect(customer.target);
  const pos = world.slots[customer.target].queue.indexOf(customer);
  return {
    x: rect.x + 34 + pos * 46,
    y: rect.y + rect.height + 8,
  };
}

function serveCustomer(world, customer, dt) {
  const slot = world.slots[customer.target];
  const def = buildingDef(slot.type);
  const cashiers = staffCount(world, 'cashier');
  const service = def.service * (cashiers > 0 ? 0.65 : 1) * (1 - 0.08 * (slot.level - 1));
  customer.serve += dt;
  if (customer.serve >= service) {
    const price = Math.round(def.price * (1 + 0.25 * (slot.level - 1)));
    world.money += price;
    world.stats.revenue += price;
    world.stats.served += 1;
    customer.paid = price;
    customer.state = 'leave';
    const rect = slotRect(customer.target);
    world.floaters.push({
      x: rect.x + rect.width / 2,
      y: rect.y + 14,
      text: `+$${price}`,
      color: '#3d9b57',
      life: 1.2,
    });
    slot.queue.splice(slot.queue.indexOf(customer), 1);
    world.happiness = Math.min(100, world.happiness + 0.6);
  }
}

function stepCustomer(world, customer, dt) {
  customer.bob += dt * 8;
  if (customer.state === 'walk') {
    customer.x += customer.dir * customer.speed * dt;
    if (customer.x < -30 || customer.x > 910) {
      customer.gone = true;
    }
    return;
  }
  if (customer.state === 'toQueue') {
    const spot = queueSpot(world, customer);
    const dx = spot.x - customer.x;
    const dy = spot.y - customer.y;
    const dist = Math.hypot(dx, dy);
    const step = customer.speed * 1.5 * dt;
    if (dist <= step) {
      customer.x = spot.x;
      customer.y = spot.y;
      customer.state = 'queue';
    } else {
      customer.x += (dx / dist) * step;
      customer.y += (dy / dist) * step;
    }
    return;
  }
  if (customer.state === 'queue') {
    const spot = queueSpot(world, customer);
    customer.x += (spot.x - customer.x) * Math.min(1, dt * 4);
    customer.y += (spot.y - customer.y) * Math.min(1, dt * 4);
    customer.wait += dt;
    const slot = world.slots[customer.target];
    const first = slot && slot.queue[0] === customer;
    if (first) {
      customer.state = 'serve';
      customer.serve = 0;
    } else if (customer.wait > QUEUE_PATIENCE) {
      // Gave up waiting: out of the queue, off down the road, mood down.
      slot.queue.splice(slot.queue.indexOf(customer), 1);
      world.stats.lost += 1;
      world.happiness = Math.max(5, world.happiness - 1.5);
      customer.state = 'angry';
      customer.dir = customer.x < 450 ? -1 : 1;
    }
    return;
  }
  if (customer.state === 'serve') {
    serveCustomer(world, customer, dt);
    return;
  }
  if (customer.state === 'leave' || customer.state === 'angry') {
    customer.y += (ROAD.y + 34 - customer.y) * Math.min(1, dt * 3);
    customer.x += customer.dir * customer.speed * 1.2 * dt;
    if (customer.x < -30 || customer.x > 910) customer.gone = true;
  }
}

function stepStaff(world, dt) {
  for (const member of world.staff) {
    member.bob += dt * 6;
    member.x += member.dir * 22 * dt;
    if (member.x < 60) member.dir = 1;
    if (member.x > 860) member.dir = -1;
  }
}

function stepFloaters(world, dt) {
  for (const floater of world.floaters) {
    floater.life -= dt;
    floater.y -= 26 * dt;
  }
  world.floaters = world.floaters.filter((f) => f.life > 0);
}

/** Advance the world by `dt` seconds of play time. */
export function stepWorld(world, dt) {
  world.time += dt;
  if (world.screen !== 'play' || world.paused) return;
  world.dayClock += dt;
  if (world.dayClock >= world.dayLength) {
    closeDay(world);
    return;
  }
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnCustomer(world);
    world.spawnTimer = spawnGap(world) * range(world.rng, 0.7, 1.3);
  }
  for (const customer of world.customers) stepCustomer(world, customer, dt);
  world.customers = world.customers.filter((c) => !c.gone);
  stepStaff(world, dt);
  stepFloaters(world, dt);
  // Happiness drifts back toward the middle when the lane is calm.
  const cleaners = staffCount(world, 'cleaner');
  const drift = (72 + cleaners * 4 - world.happiness) * 0.01 * dt;
  world.happiness = Math.max(5, Math.min(100, world.happiness + drift));
}

export function dayProgress(world) {
  return Math.min(1, world.dayClock / world.dayLength);
}

export function clockLabel(world) {
  // The market opens at 8:00 and the day runs to 20:00.
  const minutes = 8 * 60 + Math.floor(dayProgress(world) * 12 * 60);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

/** What the build menu shows for a stall the player can afford, or not. */
export function canAfford(world, buildingId) {
  const def = BUILDINGS.find((b) => b.id === buildingId);
  return world.money >= def.cost;
}

export function levelPrice(world, slotIndex) {
  const slot = world.slots[slotIndex];
  if (!slot || slot.level >= MAX_LEVEL) return null;
  return buildingDef(slot.type).price * (1 + 0.25 * slot.level);
}
