// The world renderer: the lane, its stalls, its shoppers and its staff.
// Everything is drawn on one canvas with flat, bright shapes — no images,
// no fonts beyond the system stack — so the game looks the same everywhere.

import { PLOT, ROAD } from './config.js';
import { buildingDef, slotRect } from './state.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 16 * scale, 0, Math.PI * 2);
  ctx.arc(x + 18 * scale, y - 6 * scale, 20 * scale, 0, Math.PI * 2);
  ctx.arc(x + 40 * scale, y, 15 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, y) {
  ctx.fillStyle = '#8a5a32';
  ctx.fillRect(x - 4, y, 8, 22);
  ctx.fillStyle = '#3d9b57';
  ctx.beginPath();
  ctx.arc(x, y - 6, 20, 0, Math.PI * 2);
  ctx.arc(x - 14, y + 4, 13, 0, Math.PI * 2);
  ctx.arc(x + 14, y + 4, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e86a92';
  for (const [dx, dy] of [[-10, -12], [8, -16], [0, 2]]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBackground(ctx, world) {
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#8ec9ee');
  sky.addColorStop(0.55, '#cfeefb');
  sky.addColorStop(0.55, '#7ec850');
  sky.addColorStop(1, '#69b844');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  drawCloud(ctx, 120 + (world.time * 6) % 1400 - 100, 42, 1);
  drawCloud(ctx, 700 + (world.time * 4) % 900 - 200, 26, 0.8);
  drawCloud(ctx, 1050, 58, 0.7);
  // A warm evening tint creeps in as the day runs out.
  const dusk = Math.max(0, (world.dayClock / world.dayLength - 0.7) / 0.3);
  if (world.screen === 'play' && dusk > 0) {
    ctx.fillStyle = `rgba(242,140,60,${(dusk * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  // Trees and benches frame the market.
  drawTree(ctx, 18, 150);
  drawTree(ctx, 18, 330);
  drawTree(ctx, 18, 500);
  drawTree(ctx, 876, 150);
  drawTree(ctx, 876, 330);
  // The road customers stroll along.
  ctx.fillStyle = '#5d5a55';
  ctx.fillRect(0, ROAD.y, 880, ROAD.height);
  ctx.fillStyle = '#f7c948';
  for (let x = 8; x < 880; x += 48) ctx.fillRect(x, ROAD.y + ROAD.height / 2 - 2, 26, 4);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(0, ROAD.y, 880, 5);
  ctx.fillRect(0, ROAD.y + ROAD.height - 5, 880, 5);
  // Grass tufts between the pitches.
  ctx.fillStyle = '#5da53c';
  for (const [x, y] of [[300, 540], [620, 540], [120, 92], [820, 92]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4, y - 10);
    ctx.lineTo(x + 8, y);
    ctx.fill();
  }
}

/** A little walking person: head, shirt, legs that swing with `bob`. */
export function drawPerson(ctx, x, y, shirt, skin, bob, opts = {}) {
  const swing = Math.sin(bob) * 4;
  ctx.strokeStyle = '#33302e';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  // Legs.
  ctx.beginPath();
  ctx.moveTo(x, y - 14);
  ctx.lineTo(x - 4 + swing, y);
  ctx.moveTo(x, y - 14);
  ctx.lineTo(x + 4 - swing, y);
  ctx.stroke();
  // Body.
  ctx.fillStyle = shirt;
  roundRect(ctx, x - 8, y - 30, 16, 18, 5);
  ctx.fill();
  // Arms.
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 26);
  ctx.lineTo(x - 12, y - 16 - swing * 0.5);
  ctx.moveTo(x + 8, y - 26);
  ctx.lineTo(x + 12, y - 16 + swing * 0.5);
  ctx.stroke();
  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, y - 38, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33302e';
  ctx.beginPath();
  ctx.arc(x, y - 41, 9, Math.PI, 0);
  ctx.fill();
  if (opts.hat) {
    ctx.fillStyle = opts.hat;
    ctx.beginPath();
    ctx.arc(x, y - 42, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 11, y - 43, 22, 3);
  }
  if (opts.sign) {
    ctx.fillStyle = '#fff8e0';
    ctx.strokeStyle = '#8a5a32';
    ctx.lineWidth = 2;
    roundRect(ctx, x + 10, y - 58, 26, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SALE', x + 23, y - 45);
  }
  if (opts.angry) {
    ctx.fillStyle = '#d63a2f';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 54);
  }
  if (opts.happy) {
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♪', x + 14, y - 48);
  }
}

function drawAwning(ctx, x, y, w, colorA, colorB) {
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.fillRect(x + (i * w) / 6, y, w / 6 + 1, 16);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x, y + 14, w, 3);
}

function drawBuilding(ctx, world, index) {
  const slot = world.slots[index];
  const rect = slotRect(index);
  if (!slot) {
    // An empty pitch: dashed outline, a hammer sign and a price hint.
    ctx.strokeStyle = world.hoverSlot === index ? '#ffffff' : 'rgba(255,255,255,0.75)';
    ctx.lineWidth = world.hoverSlot === index ? 3 : 2;
    ctx.setLineDash([10, 8]);
    roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`PITCH ${index + 1}`, rect.x + rect.width / 2, rect.y + 52);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Click to build', rect.x + rect.width / 2, rect.y + 74);
    if (world.selectedSlot === index) {
      ctx.strokeStyle = '#f7c948';
      ctx.lineWidth = 4;
      roundRect(ctx, rect.x - 4, rect.y - 4, rect.width + 8, rect.height + 8, 14);
      ctx.stroke();
    }
    return;
  }
  const def = buildingDef(slot.type);
  const cx = rect.x + rect.width / 2;
  // Stall body.
  ctx.fillStyle = def.color;
  roundRect(ctx, rect.x + 14, rect.y + 30, rect.width - 28, rect.height - 44, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(rect.x + 14, rect.y + rect.height - 34, rect.width - 28, 20);
  // Roof and striped awning.
  ctx.fillStyle = def.roof;
  roundRect(ctx, rect.x + 6, rect.y + 14, rect.width - 12, 22, 8);
  ctx.fill();
  drawAwning(ctx, rect.x + 14, rect.y + 38, rect.width - 28, '#fff8e0', def.roof);
  // Sign board with the stall name.
  ctx.fillStyle = '#fff8e0';
  roundRect(ctx, cx - 82, rect.y + 58, 164, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#33302e';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.name.toUpperCase(), cx, rect.y + 76);
  // The stall's own little picture.
  drawStallPicture(ctx, slot.type, cx, rect.y + 100, world.time);
  // Level stars.
  for (let i = 0; i < slot.level; i += 1) {
    ctx.fillStyle = '#f7c948';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('★', rect.x + 26 + i * 18, rect.y + 22);
  }
  // Queue dots: one per waiting customer.
  slot.queue.forEach((customer, i) => {
    ctx.fillStyle = customer.state === 'serve' ? '#3d9b57' : '#fff8e0';
    ctx.beginPath();
    ctx.arc(rect.x + 30 + i * 20, rect.y + rect.height - 8, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  if (world.selectedSlot === index) {
    ctx.strokeStyle = '#f7c948';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x - 4, rect.y - 4, rect.width + 8, rect.height + 8, 14);
    ctx.stroke();
  }
}

function drawStallPicture(ctx, type, cx, y, time) {
  if (type === 'lemonade') {
    ctx.fillStyle = '#fff8e0';
    ctx.fillRect(cx - 16, y - 8, 32, 22);
    ctx.fillStyle = '#f7c948';
    ctx.fillRect(cx - 12, y - 4, 24, 14);
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.arc(cx - 26, y + 10, 7, 0, Math.PI * 2);
    ctx.arc(cx + 26, y + 10, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'flowers') {
    for (const [dx, color] of [[-26, '#ff8fb3'], [0, '#f7c948'], [26, '#e86a92']]) {
      ctx.fillStyle = color;
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + dx + Math.cos(a) * 7, y + Math.sin(a) * 7, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.arc(cx + dx, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'bakery') {
    ctx.fillStyle = '#a86532';
    ctx.fillRect(cx - 34, y - 14, 68, 10);
    ctx.fillStyle = '#f2c89b';
    for (const dx of [-22, 0, 22]) {
      roundRect(ctx, cx + dx - 10, y - 2, 20, 12, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(cx + 26, y - 26, 8, 14);
  } else if (type === 'toys') {
    const bob = Math.sin(time * 2) * 3;
    for (const [dx, color] of [[-24, '#e4572e'], [0, '#5aa9e6'], [24, '#f7c948']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx + dx, y - 6 + bob * (dx === 0 ? -1 : 1), 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx + dx, y + 4);
      ctx.lineTo(cx + dx, y + 16);
      ctx.stroke();
    }
  } else if (type === 'cinema') {
    ctx.fillStyle = '#2b2140';
    roundRect(ctx, cx - 40, y - 14, 80, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ NOW ★', cx, y - 2);
    ctx.fillText('SHOWING', cx, y + 11);
  }
}

function drawCustomers(ctx, world) {
  for (const customer of world.customers) {
    const happy = customer.state === 'leave' && customer.paid > 0;
    drawPerson(ctx, customer.x, customer.y, customer.shirt, customer.skin, customer.bob, {
      angry: customer.state === 'angry',
      happy,
    });
    if (customer.state === 'serve') {
      ctx.fillStyle = '#33302e';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('…', customer.x, customer.y - 52);
    }
  }
}

function drawStaff(ctx, world) {
  for (const member of world.staff) {
    const hat = { cashier: '#2f6fb2', promoter: '#e4572e', cleaner: '#3d9b57' }[member.role];
    drawPerson(ctx, member.x, member.y, '#fff8e0', '#f2c89b', member.bob, {
      hat,
      sign: member.role === 'promoter',
    });
  }
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  for (const floater of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    ctx.fillStyle = floater.color;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}

/** Draw the lane itself: background, pitches, shoppers, staff and popups. */
export function drawWorld(ctx, world) {
  drawBackground(ctx, world);
  for (let i = 0; i < world.slots.length; i += 1) drawBuilding(ctx, world, i);
  drawStaff(ctx, world);
  drawCustomers(ctx, world);
  drawFloaters(ctx, world);
}
