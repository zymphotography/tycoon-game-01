// The panels around the lane: the top bar, the build and staff sidebar,
// the log strip, the title screen and the end-of-day report.
// Every clickable rectangle is exported so input handling can share it.

import { BUILDINGS, SIDEBAR, STAFF } from './config.js';
import { buildingDef, staffCount, upgradeCost } from './state.js';
import { clockLabel, dayProgress } from './sim.js';

export const TOP = { height: 64 };
export const BTN = {
  endDay: { x: 980, y: 12, w: 108, h: 40 },
  pause: { x: 1096, y: 12, w: 44, h: 40 },
  speed: { x: 1148, y: 12, w: 44, h: 40 },
  sound: { x: 1200, y: 12, w: 60, h: 40 },
};

export function buildCardRect(i) {
  return { x: SIDEBAR.x, y: 116 + i * 72, w: SIDEBAR.width, h: 66 };
}
export function staffRowRect(i) {
  return { x: SIDEBAR.x, y: 496 + i * 50, w: SIDEBAR.width, h: 44 };
}
export const SELECTED_PANEL = { x: SIDEBAR.x, y: 650, w: SIDEBAR.width, h: 62 };
export const START_BUTTON = { x: 440, y: 470, w: 400, h: 64 };
export const NEXT_DAY_BUTTON = { x: 490, y: 560, w: 300, h: 56 };

function chip(ctx, x, y, w, label, value, accent) {
  ctx.fillStyle = '#fff8e0';
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x, y, w, 40, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 14);
  ctx.fillStyle = accent || '#33302e';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(value, x + 10, y + 33);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, rect, label, enabled, accent) {
  ctx.fillStyle = enabled ? accent || '#3d9b57' : '#b9b2a2';
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 5);
}

export function drawHud(ctx, world) {
  ctx.fillStyle = '#fff8e0';
  ctx.fillRect(0, 0, 1280, TOP.height);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(0, TOP.height - 2, 1280, 2);
  // Logo.
  ctx.fillStyle = '#a86532';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MAPLE LANE', 16, 28);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('MARKET TYCOON', 16, 48);
  // Money, day, clock, mood, visitors.
  chip(ctx, 268, 12, 148, 'COINS', `$${Math.floor(world.money).toLocaleString('en-US')}`, '#2e7d32');
  chip(ctx, 424, 12, 84, 'DAY', `${world.day}`, '#a86532');
  chip(ctx, 516, 12, 150, `CLOCK ${clockLabel(world)}`, '', '#33302e');
  ctx.fillStyle = '#f2a541';
  ctx.fillRect(526, 40, 130 * dayProgress(world), 6);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(526 + 130 * dayProgress(world), 40, 130 * (1 - dayProgress(world)), 6);
  const mood = world.happiness >= 70 ? '😊' : world.happiness >= 45 ? '😐' : '😟';
  chip(ctx, 674, 12, 118, 'MOOD', `${mood} ${Math.round(world.happiness)}%`, '#e86a92');
  chip(ctx, 800, 12, 164, 'VISITORS / SERVED', `${world.stats.visitors} / ${world.stats.served}`, '#2f6fb2');
  // Controls.
  button(ctx, BTN.endDay, 'End Day ⏎', true, '#e4572e');
  button(ctx, BTN.pause, world.paused ? '▶' : '❚❚', true, '#5aa9e6');
  button(ctx, BTN.speed, `${world.speed}×`, true, '#9b7ede');
  button(ctx, BTN.sound, world.muted ? '♪ ✕' : '♪', true, '#3d9b57');
}

function drawBuildMenu(ctx, world) {
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BUILD  —  pick a stall, click a pitch  (keys 1–5)', SIDEBAR.x, 108);
  BUILDINGS.forEach((def, i) => {
    const rect = buildCardRect(i);
    const selected = world.selectedBuild === i;
    const afford = world.money >= def.cost;
    ctx.fillStyle = afford ? '#ffffff' : '#efe9dc';
    ctx.strokeStyle = selected ? '#f2a541' : '#d8c9a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = def.color;
    roundRectPath(ctx, rect.x + 8, rect.y + 8, 46, 50, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(def.short[0], rect.x + 31, rect.y + 40);
    ctx.fillStyle = '#33302e';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(def.name, rect.x + 64, rect.y + 22);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`$${def.price} a sale · upkeep $${def.upkeep}/day`, rect.x + 64, rect.y + 40);
    ctx.fillText(def.blurb, rect.x + 64, rect.y + 56);
    ctx.fillStyle = afford ? '#2e7d32' : '#c0392b';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`$${def.cost}`, rect.x + rect.w - 10, rect.y + 28);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`[${i + 1}]`, rect.x + rect.w - 10, rect.y + 48);
  });
}

function drawStaffPanel(ctx, world) {
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STAFF  —  hire help for the lane', SIDEBAR.x, 488);
  STAFF.forEach((role, i) => {
    const rect = staffRowRect(i);
    const count = staffCount(world, role.id);
    const full = count >= 2;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#d8c9a3';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = role.hat;
    ctx.beginPath();
    ctx.arc(rect.x + 24, rect.y + 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(role.name[0], rect.x + 24, rect.y + 27);
    ctx.fillStyle = '#33302e';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${role.name}${count > 0 ? `  ×${count}` : ''}`, rect.x + 44, rect.y + 18);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(role.blurb, rect.x + 44, rect.y + 34);
    const hireRect = { x: rect.x + rect.w - 96, y: rect.y + 7, w: 86, h: 30 };
    button(ctx, hireRect, full ? 'FULL' : `Hire $${role.wage}`, !full, role.hat);
  });
}

function drawSelectedPanel(ctx, world) {
  const panel = SELECTED_PANEL;
  const slot = world.selectedSlot >= 0 ? world.slots[world.selectedSlot] : null;
  ctx.fillStyle = '#fff8e0';
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, panel.x, panel.y, panel.w, panel.h, 10);
  ctx.fill();
  ctx.stroke();
  if (!slot) {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click a pitch to build, or a stall to manage it.', panel.x + 12, panel.y + 26);
    ctx.fillText('Goal: grow the lane — earn $5,000 in total sales.', panel.x + 12, panel.y + 46);
    return;
  }
  const def = buildingDef(slot.type);
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${def.name} · Lv ${slot.level}`, panel.x + 12, panel.y + 22);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Upkeep $${def.upkeep * slot.level}/day · queue ${slot.queue.length}/${def.queue}`, panel.x + 12, panel.y + 42);
  const upRect = { x: panel.x + panel.w - 190, y: panel.y + 12, w: 88, h: 38 };
  const sellRect = { x: panel.x + panel.w - 94, y: panel.y + 12, w: 82, h: 38 };
  const cost = slot.level < 4 ? upgradeCost(slot.level) : null;
  button(ctx, upRect, cost === null ? 'MAX' : `Upgrade $${cost}`, cost !== null && world.money >= cost, '#f2a541');
  button(ctx, sellRect, 'Sell', true, '#e4572e');
}

export function drawSidebar(ctx, world) {
  drawBuildMenu(ctx, world);
  drawStaffPanel(ctx, world);
  drawSelectedPanel(ctx, world);
}

export function drawLog(ctx, world) {
  ctx.fillStyle = 'rgba(51,48,46,0.85)';
  roundRectPath(ctx, 36, 636, 844, 76, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  world.log.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 52, 660 + i * 22);
  });
  if (world.log.length === 0) {
    ctx.fillText('Welcome to Maple Lane! Pick a stall on the right, then click an empty pitch.', 52, 660);
  }
  ctx.fillStyle = '#c9bfa5';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Space pause · N end day · M sound · 1–5 pick a stall', 52, 702);
}

/** The title screen, drawn over a lively demo lane. */
export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20,32,48,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7c948';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('MAPLE LANE', 640, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('MARKET TYCOON', 640, 244);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#fff8e0';
  ctx.fillText('Buy a pitch. Open a stall. Keep the shoppers smiling.', 640, 292);
  ctx.fillText('Five stalls to build · Three helpers to hire · Every day ends with a profit report', 640, 322);
  button(ctx, START_BUTTON, '▶  OPEN YOUR MARKET', true, '#3d9b57');
  ctx.fillStyle = '#fff8e0';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Mouse: click a pitch, then a stall card — Keys: 1–5 pick a stall, Space pause, N end day', 640, 566);
  ctx.fillText('No network, no account, just you and the lane.', 640, 592);
  if (world.bestDay > 0) {
    ctx.fillStyle = '#f7c948';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`Best day so far: $${world.bestDay} profit`, 640, 626);
  }
}

/** The end-of-day profit report. */
export function drawProfit(ctx, world) {
  const report = world.lastReport;
  ctx.fillStyle = 'rgba(20,32,48,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff8e0';
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 3;
  roundRectPath(ctx, 390, 90, 500, 540, 18);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a86532';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`DAY ${report.day} — MARKET REPORT`, 640, 146);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`${report.visitors} visitors · ${report.served} served · ${report.lost} walked away`, 640, 176);
  const rows = [
    ['Sales', report.revenue, '#2e7d32', '+'],
    ['Stall upkeep', -report.upkeep, '#c0392b', '−'],
    ['Staff wages', -report.wages, '#c0392b', '−'],
    ['Ground rent', -report.rent, '#c0392b', '−'],
  ];
  let y = 226;
  for (const [label, amount, color, sign] of rows) {
    ctx.fillStyle = '#33302e';
    ctx.font = '17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, 440, y);
    ctx.fillStyle = color;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${sign}$${Math.abs(amount)}`, 840, y);
    ctx.strokeStyle = '#e5dcc4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(440, y + 10);
    ctx.lineTo(840, y + 10);
    ctx.stroke();
    y += 44;
  }
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PROFIT', 440, y + 8);
  ctx.fillStyle = report.profit >= 0 ? '#2e7d32' : '#c0392b';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${report.profit >= 0 ? '+' : '−'}$${Math.abs(report.profit)}`, 840, y + 10);
  y += 52;
  const stars = report.profit >= 150 ? 3 : report.profit >= 40 ? 2 : report.profit >= 0 ? 1 : 0;
  ctx.font = '34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2a541';
  ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, y + 16);
  y += 56;
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(
    stars === 3 ? 'A golden day on the lane!' : stars === 2 ? 'A solid day — the lane is growing.' : stars === 1 ? 'Breaking even. Build more stalls!' : 'A loss — trim upkeep or add stalls.',
    640,
    y + 8,
  );
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Coins now: $${Math.floor(world.money).toLocaleString('en-US')}`, 640, y + 38);
  button(ctx, NEXT_DAY_BUTTON, 'NEXT DAY  →', true, '#3d9b57');
}
