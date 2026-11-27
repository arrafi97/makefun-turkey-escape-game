// Feathered Fugitive — every picture in the game, drawn by hand on canvas:
// the turkey, the farmer, the farmyard, the barn, the kitchen, the oven,
// the carving knives, the corn and the autumn sky. No images are loaded.
import { GROUND_Y, KIND, VIEW_HEIGHT } from './config.js';
import { farmerScreenX } from './farmer.js';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function drawSky(ctx, zone, time, vw) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  grad.addColorStop(0, zone.sky[0]);
  grad.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vw, VIEW_HEIGHT);
  // Sun with a soft halo.
  ctx.fillStyle = zone.sun;
  ellipse(ctx, vw - 140, 74, 34, 34);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ellipse(ctx, vw - 140, 74, 52, 52);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  for (let i = 0; i < 7; i += 1) {
    const cx = ((hash(i) * 1400 + time * 12) % (vw + 320)) - 160;
    const cy = 40 + hash(i + 20) * 110;
    const s = 0.7 + hash(i + 40) * 0.7;
    ellipse(ctx, cx, cy, 42 * s, 15 * s);
    ctx.fill();
    ellipse(ctx, cx + 26 * s, cy + 5, 30 * s, 12 * s);
    ctx.fill();
    ellipse(ctx, cx - 28 * s, cy + 6, 26 * s, 11 * s);
    ctx.fill();
  }
  // Falling autumn leaves in the farmyard.
  if (zone.id === 'farmyard') {
    for (let i = 0; i < 14; i += 1) {
      const lx = ((hash(i + 60) * (vw + 100) + time * (18 + hash(i) * 14)) % (vw + 100)) - 50;
      const ly = (hash(i + 80) * 300 + time * (26 + hash(i + 50) * 20)) % 330;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(time * 2 + i) * 0.8);
      ctx.fillStyle = ['#d86a2a', '#e8a13c', '#b8452a'][i % 3];
      ellipse(ctx, 0, 0, 7, 4);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawHills(ctx, zone, distance, vw) {
  ctx.fillStyle = zone.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= vw; x += 40) {
    const wx = x + distance * 0.18;
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.006) * 46 - Math.sin(wx * 0.0016) * 30);
  }
  ctx.lineTo(vw, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = zone.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= vw; x += 40) {
    const wx = x + distance * 0.4;
    ctx.lineTo(x, GROUND_Y - 42 - Math.sin(wx * 0.009 + 2) * 22);
  }
  ctx.lineTo(vw, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmyardProps(ctx, zone, distance, time, vw) {
  // The farmhouse, trees and fence posts scroll past at different depths.
  const houseX = vw * 0.72 - ((distance * 0.55) % (vw + 700)) + 300;
  if (houseX > -260 && houseX < vw + 60) {
    ctx.fillStyle = '#a8432a';
    ctx.fillRect(houseX, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = '#7d2f1d';
    ctx.beginPath();
    ctx.moveTo(houseX - 14, GROUND_Y - 148);
    ctx.lineTo(houseX + 95, GROUND_Y - 205);
    ctx.lineTo(houseX + 204, GROUND_Y - 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(houseX + 26, GROUND_Y - 116, 30, 30);
    ctx.fillRect(houseX + 134, GROUND_Y - 116, 30, 30);
    ctx.fillStyle = '#5f2c16';
    ctx.fillRect(houseX + 80, GROUND_Y - 72, 32, 72);
    ctx.fillStyle = '#c98a3d';
    ctx.fillRect(houseX + 150, GROUND_Y - 210, 22, 34);
  }
  for (let i = 0; i < 12; i += 1) {
    const spacing = 420;
    const wx = i * spacing + hash(i + 100) * 180;
    const sx = wx - distance * 0.55;
    const wrapped = ((sx % (vw + 500)) + vw + 500) % (vw + 500) - 250;
    const s = 0.8 + hash(i + 130) * 0.5;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(wrapped - 4 * s, GROUND_Y - 86 * s, 8 * s, 86 * s);
    ctx.fillStyle = ['#c96a2a', '#d88a2a', '#b8452a'][i % 3];
    ellipse(ctx, wrapped, GROUND_Y - 104 * s, 34 * s, 30 * s);
    ctx.fill();
    ellipse(ctx, wrapped - 20 * s, GROUND_Y - 88 * s, 22 * s, 18 * s);
    ctx.fill();
    ellipse(ctx, wrapped + 20 * s, GROUND_Y - 88 * s, 22 * s, 18 * s);
    ctx.fill();
  }
  // A low fence runs along the back of the yard.
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = -20; x < vw + 20; x += 64) {
    const sx = x - ((distance * 0.85) % 64);
    ctx.moveTo(sx, GROUND_Y - 34);
    ctx.lineTo(sx, GROUND_Y - 8);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 30);
  ctx.lineTo(vw, GROUND_Y - 30);
  ctx.moveTo(0, GROUND_Y - 14);
  ctx.lineTo(vw, GROUND_Y - 14);
  ctx.stroke();
}

function drawBarnInterior(ctx, zone, distance, time, vw) {
  // Plank walls, hanging lanterns and roof beams.
  ctx.fillStyle = '#4a2c17';
  ctx.fillRect(0, 0, vw, GROUND_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 24; y < GROUND_Y; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(vw, y);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i += 1) {
    const lx = ((i * 340 - distance * 0.5) % (vw + 200) + vw + 200) % (vw + 200) - 100;
    const sway = Math.sin(time * 1.2 + i) * 4;
    ctx.strokeStyle = '#2c1a0c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, 64);
    ctx.stroke();
    ctx.fillStyle = '#ffca6a';
    ellipse(ctx, lx + sway, 78, 13, 17);
    ctx.fill();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffca6a';
    ellipse(ctx, lx + sway, 78, 46, 52);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Roof beams overhead.
  ctx.fillStyle = '#3a2110';
  for (let x = -((distance * 0.7) % 260); x < vw + 260; x += 260) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(0.5);
    ctx.fillRect(-14, -30, 28, 190);
    ctx.restore();
  }
}

function drawKitchenInterior(ctx, zone, distance, time, vw) {
  // A warm, softly checkered wall and a bright window. The checks are
  // large and low-contrast so the play reads over them, not against them.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(0, 0, vw, GROUND_Y);
  ctx.fillStyle = '#e0d0ae';
  for (let y = 0; y < GROUND_Y; y += 78) {
    for (let x = ((y / 78) % 2) * 78; x < vw; x += 156) {
      ctx.fillRect(x, y, 78, 78);
    }
  }
  // Window with evening light.
  const winX = vw - 220;
  ctx.fillStyle = '#8a5a28';
  rr(ctx, winX - 8, 46, 168, 150, 8);
  ctx.fill();
  const wgrad = ctx.createLinearGradient(0, 54, 0, 196);
  wgrad.addColorStop(0, '#ffe9a8');
  wgrad.addColorStop(1, '#ff9e57');
  ctx.fillStyle = wgrad;
  ctx.fillRect(winX, 54, 152, 134);
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(winX + 72, 54, 8, 134);
  ctx.fillRect(winX, 116, 152, 8);
}

function drawGround(ctx, zone, distance, vw) {
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, vw, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = zone.groundTop;
  ctx.fillRect(0, GROUND_Y, vw, 10);
  // Scuffs and straw that scroll with the world.
  for (let i = 0; i < 26; i += 1) {
    const spacing = 150;
    const wx = i * spacing + hash(i + 200) * 90;
    const sx = ((wx - distance) % (vw + 300) + vw + 300) % (vw + 300) - 150;
    ctx.fillStyle = zone.id === 'kitchen' ? 'rgba(120,80,40,0.5)' : 'rgba(0,0,0,0.18)';
    ellipse(ctx, sx, GROUND_Y + 22 + hash(i + 210) * 44, 16 + hash(i + 220) * 14, 4);
    ctx.fill();
  }
  if (zone.id === 'farmyard') {
    ctx.strokeStyle = '#7fae4c';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i += 1) {
      const wx = i * 190 + hash(i + 300) * 80;
      const sx = ((wx - distance) % (vw + 200) + vw + 200) % (vw + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y + 12);
      ctx.lineTo(sx - 3, GROUND_Y + 2);
      ctx.moveTo(sx + 4, GROUND_Y + 12);
      ctx.lineTo(sx + 7, GROUND_Y + 3);
      ctx.stroke();
    }
  }
}

// --- the turkey ---------------------------------------------------------------

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hiding) return;
  const x = turkey.x;
  const y = turkey.y;
  const blink = (time * 11) % 1;
  const squashY = 1 - turkey.squash * 0.18;
  const squashX = 1 + turkey.squash * 0.12;
  ctx.save();
  ctx.translate(x + turkey.w / 2, y + turkey.h);
  // The turkey is drawn for a 64x56 bird and scaled to its real size.
  ctx.scale((squashX * turkey.w) / 64, (squashY * turkey.h) / 56);
  if (turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;

  // Tail fan.
  ctx.fillStyle = '#6b4423';
  const tailSpread = turkey.grounded && !turkey.sliding ? 0.5 : 0.9;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * tailSpread * 0.42 - 0.15);
    ellipse(ctx, -30, -34, 7, 24);
    ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2e' : '#6b4423';
    ctx.restore();
  }
  ctx.fillStyle = '#8a5a2e';

  // Legs: a quick two-step while running, tucked while jumping.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (turkey.grounded && !turkey.sliding) {
    const a = Math.sin(turkey.runPhase) * 10;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + a, 0);
    ctx.moveTo(8, -8);
    ctx.lineTo(8 - a, 0);
    ctx.stroke();
  } else if (!turkey.grounded) {
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-12, 2);
    ctx.moveTo(8, -8);
    ctx.lineTo(14, 2);
    ctx.stroke();
  }

  // Body.
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, 0, -26, 30, 24);
  ctx.fill();
  ctx.fillStyle = '#a86a38';
  ellipse(ctx, 0, -30, 26, 18);
  ctx.fill();
  // Wing: flaps hard in the air, tucked on the ground.
  const flap = turkey.grounded ? 0.15 : Math.sin(time * 18) * 0.5 - 0.3;
  ctx.save();
  ctx.translate(-4, -28);
  ctx.rotate(flap);
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, -12, 0, 18, 10);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.strokeStyle = '#a86a38';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(20, -40);
  ctx.quadraticCurveTo(28, -52, 26, -58);
  ctx.stroke();
  ctx.fillStyle = '#e8e0d0';
  ellipse(ctx, 27, -60, 11, 10);
  ctx.fill();
  // Beak, wattle and eye.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(36, -62);
  ctx.lineTo(46, -58);
  ctx.lineTo(36, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c93a2a';
  ellipse(ctx, 33, -50, 4, 7);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 30, -62, 2.2, 2.2 + blink * 1.2);
  ctx.fill();

  ctx.restore();

  // Dust puffs.
  ctx.fillStyle = 'rgba(210,180,140,0.55)';
  for (const puff of turkey.dust) {
    ctx.globalAlpha = (puff.life / puff.max) * 0.55;
    ellipse(ctx, puff.x, puff.y - 4, 8, 5);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// --- the farmer -----------------------------------------------------------------

export function drawFarmer(ctx, farmer, turkey, time) {
  const mood = farmer.mood;
  let fx;
  if (mood === 'search') {
    fx = turkey.x - 190;
  } else {
    fx = farmerScreenX(farmer, turkey.x);
  }
  if (fx < -130) return;
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 4;
  const looming = mood === 'loom';
  ctx.save();
  ctx.translate(fx + 40, GROUND_Y - bob);
  if (looming) ctx.scale(1.18, 1.18);

  // Pitchfork, held high while he runs.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.lineTo(-38, -6);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -96);
  ctx.lineTo(-32, -116);
  ctx.moveTo(-26, -96);
  ctx.lineTo(-26, -118);
  ctx.moveTo(-26, -96);
  ctx.lineTo(-20, -116);
  ctx.stroke();

  // Legs.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 8;
  const a = Math.sin(farmer.runPhase) * 12;
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.lineTo(-4 + a, 0);
  ctx.moveTo(8, -44);
  ctx.lineTo(8 - a, 0);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = '#c93a2a';
  rr(ctx, -18, -92, 42, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#3a5a8a';
  rr(ctx, -16, -62, 38, 62, 6);
  ctx.fill();
  ctx.fillStyle = '#2c4a72';
  ctx.fillRect(-16, -62, 8, 26);
  ctx.fillRect(14, -62, 8, 26);

  // Arms pumping.
  ctx.strokeStyle = '#c93a2a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(20, -84);
  ctx.lineTo(30 - a * 0.4, -58);
  ctx.moveTo(-14, -84);
  ctx.lineTo(-24 + a * 0.4, -58);
  ctx.stroke();

  // Head, beard and straw hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 4, -104, 13, 13);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ellipse(ctx, 6, -94, 10, 7);
  ctx.fill();
  ctx.fillStyle = '#e8c33c';
  ellipse(ctx, 4, -114, 20, 6);
  ctx.fill();
  rr(ctx, -8, -128, 24, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 12, -106, 2, 2);
  ctx.fill();
  if (mood === 'search') {
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', 34, -128);
  }
  if (looming) {
    ctx.fillStyle = '#c93a2a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('!', 30, -128);
  }
  ctx.restore();
}

// --- obstacles, pickups, knives ---------------------------------------------------

function drawFence(ctx, sx, item) {
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(sx, item.y, 6, item.h);
  ctx.fillRect(sx + item.w - 6, item.y, 6, item.h);
  ctx.fillStyle = '#a86a38';
  ctx.fillRect(sx - 4, item.y + 6, item.w + 8, 9);
  ctx.fillRect(sx - 4, item.y + 30, item.w + 8, 9);
}

function drawHaybale(ctx, sx, item, time) {
  ctx.fillStyle = '#d8a83c';
  ellipse(ctx, sx + item.w / 2, item.y + item.h / 2, item.w / 2, item.h / 2);
  ctx.fill();
  ctx.strokeStyle = '#a87a22';
  ctx.lineWidth = 3;
  ellipse(ctx, sx + item.w / 2, item.y + item.h / 2, item.w / 2 - 8, item.h / 2 - 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx + 10, item.y + 12);
  ctx.lineTo(sx + item.w - 10, item.y + 12);
  ctx.moveTo(sx + 10, item.y + item.h - 12);
  ctx.lineTo(sx + item.w - 10, item.y + item.h - 12);
  ctx.stroke();
}

function drawPumpkin(ctx, sx, item) {
  ctx.fillStyle = '#e86a1a';
  ellipse(ctx, sx + item.w / 2, item.y + item.h / 2, item.w / 2, item.h / 2);
  ctx.fill();
  ctx.strokeStyle = '#c95a10';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(sx + item.w / 2 + i * 10, item.y + item.h / 2, 8, item.h / 2 - 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a7a2a';
  ctx.fillRect(sx + item.w / 2 - 3, item.y - 6, 6, 10);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, sx + item.w / 2 - 9, item.y + 16, 3, 4);
  ctx.fill();
  ellipse(ctx, sx + item.w / 2 + 9, item.y + 16, 3, 4);
  ctx.fill();
}

function drawBeam(ctx, sx, item) {
  // A beam hung from the ceiling by two ropes: its bottom edge is 46
  // above the ground, so Tom must slide under it. The ropes are thin so
  // the beam reads as a hanging thing, not a wall.
  ctx.strokeStyle = '#3a2110';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx + 6, 0);
  ctx.lineTo(sx + 6, item.y);
  ctx.moveTo(sx + item.w - 6, 0);
  ctx.lineTo(sx + item.w - 6, item.y);
  ctx.stroke();
  ctx.fillStyle = '#5f3620';
  ctx.fillRect(sx - 6, item.y, item.w + 12, item.h);
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(sx, item.y, item.w, item.h);
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(sx - 6, item.y + item.h - 8, item.w + 12, 8);
  ctx.fillStyle = '#e8c33c';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('DUCK!', sx - 8, item.y + item.h + 20);
}

function drawMud(ctx, sx, item, time) {
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, sx + item.w / 2, GROUND_Y + 2, item.w / 2, 9);
  ctx.fill();
  ctx.fillStyle = '#8a5a2e';
  ellipse(ctx, sx + item.w / 2, GROUND_Y, item.w / 2 - 8, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  const bx = sx + item.w / 2 + Math.sin(time * 2 + sx) * 20;
  ellipse(ctx, bx, GROUND_Y - 2, 4, 2.5);
  ctx.fill();
}

function drawOven(ctx, sx, item, time) {
  // A big farmhouse oven, door glowing and flames licking the top.
  ctx.fillStyle = '#3c3c46';
  rr(ctx, sx - 4, item.y - 6, item.w + 8, item.h + 6, 8);
  ctx.fill();
  ctx.fillStyle = '#565660';
  rr(ctx, sx + 8, item.y + 10, item.w - 16, 54, 6);
  ctx.fill();
  const glow = 0.65 + Math.sin(time * 7) * 0.2;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 60)}, 30, ${glow})`;
  rr(ctx, sx + 16, item.y + 20, item.w - 32, 34, 5);
  ctx.fill();
  ctx.strokeStyle = '#22222a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx + 8, item.y + 10);
  ctx.lineTo(sx + item.w - 8, item.y + 10);
  ctx.moveTo(sx + 8, item.y + 64);
  ctx.lineTo(sx + item.w - 8, item.y + 64);
  ctx.stroke();
  ctx.fillStyle = '#c8c8c8';
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, sx + 22 + i * 26, item.y + 76, 6, 6);
    ctx.fill();
  }
  // Flames on top.
  for (let i = 0; i < 4; i += 1) {
    const fx = sx + 12 + i * 22;
    const fh = 16 + Math.sin(time * 9 + i * 2) * 6;
    ctx.fillStyle = i % 2 === 0 ? '#ff9e1a' : '#ff5a1a';
    ctx.beginPath();
    ctx.moveTo(fx, item.y - 6);
    ctx.quadraticCurveTo(fx + 5, item.y - 6 - fh, fx + 11, item.y - 6);
    ctx.closePath();
    ctx.fill();
  }
  // Chimney with smoke.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(sx + item.w - 30, item.y - 44, 18, 40);
  ctx.fillStyle = 'rgba(220,220,220,0.5)';
  for (let i = 0; i < 3; i += 1) {
    const sy = item.y - 52 - ((time * 26 + i * 22) % 66);
    ellipse(ctx, sx + item.w - 21 + Math.sin(time + i) * 6, sy, 7, 5);
    ctx.fill();
  }
}

function drawPan(ctx, sx, item) {
  ctx.fillStyle = '#2c2c2c';
  ellipse(ctx, sx + item.w / 2, item.y + 20, 26, 15);
  ctx.fill();
  ctx.fillStyle = '#4a4a4a';
  ellipse(ctx, sx + item.w / 2, item.y + 17, 22, 11);
  ctx.fill();
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(sx + item.w - 2, item.y + 16);
  ctx.lineTo(sx + item.w + 22, item.y + 6);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,200,60,0.7)';
  ellipse(ctx, sx + item.w / 2, item.y + 8, 8, 4);
  ctx.fill();
}

function drawKnife(ctx, sx, item, falling) {
  ctx.save();
  ctx.translate(sx + item.w / 2, item.y + item.h / 2);
  if (falling) ctx.rotate(0.12);
  else ctx.rotate(-0.5);
  ctx.fillStyle = '#d8dce2';
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(6, -26);
  ctx.lineTo(10, 8);
  ctx.lineTo(0, 20);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f6f8';
  ctx.fillRect(-4, -24, 3, 40);
  ctx.fillStyle = '#5f3620';
  rr(ctx, -6, 18, 12, 14, 3);
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, sx, item, time) {
  const y = item.y + Math.sin(time * 3 + (item.bob || 0)) * 4;
  ctx.fillStyle = '#3f7a2a';
  ellipse(ctx, sx + 4, y + 14, 5, 12);
  ctx.fill();
  ellipse(ctx, sx + 20, y + 14, 5, 12);
  ctx.fill();
  ctx.fillStyle = '#f2c230';
  ellipse(ctx, sx + 12, y + 10, 8, 12);
  ctx.fill();
  ctx.fillStyle = '#d8a018';
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 5, y + 4 + r * 6);
    ctx.lineTo(sx + 19, y + 4 + r * 6);
    ctx.stroke();
  }
}

function drawFeather(ctx, sx, item, time) {
  const y = item.y + Math.sin(time * 4) * 5;
  ctx.save();
  ctx.translate(sx + 13, y + 13);
  ctx.rotate(Math.sin(time * 2) * 0.3);
  ctx.fillStyle = '#f2c230';
  ellipse(ctx, 0, 0, 6, 14);
  ctx.fill();
  ctx.strokeStyle = '#c98f10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.restore();
}

function drawHaystack(ctx, sx, item, time, hiding) {
  const shake = hiding ? Math.sin(time * 30) * 2 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = '#d8a83c';
  ctx.beginPath();
  ctx.moveTo(sx, GROUND_Y);
  ctx.quadraticCurveTo(sx + item.w / 2, item.y - 26, sx + item.w, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a87a22';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(sx + 12 + i * 14, GROUND_Y - 8);
    ctx.quadraticCurveTo(sx + 16 + i * 14, item.y + 26, sx + 20 + i * 14, GROUND_Y - 4);
    ctx.stroke();
  }
  ctx.restore();
  if (hiding) {
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('…', sx + item.w / 2 - 6, item.y - 6);
  }
}

// --- the frame -------------------------------------------------------------------

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screens) {
      const scale = canvas.height / VIEW_HEIGHT;
      const vw = canvas.width / scale;
      ctx.save();
      ctx.scale(scale, scale);
      if (state.shake > 0) {
        ctx.translate((Math.random() - 0.5) * state.shake * 8, (Math.random() - 0.5) * state.shake * 6);
      }
      drawWorld(ctx, state, vw);
      ctx.restore();
      if (screens) screens(ctx, scale, vw);
      if (state.flash > 0) {
        ctx.fillStyle = `rgba(201, 58, 42, ${state.flash * 0.25})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    },
  };
}

function drawWorld(ctx, state, vw) {
  const zone = state.zone;
  const distance = state.distance;
  const time = state.time;
  if (zone.id === 'barn') drawBarnInterior(ctx, zone, distance, time, vw);
  else if (zone.id === 'kitchen') drawKitchenInterior(ctx, zone, distance, time, vw);
  else drawSky(ctx, zone, time, vw);
  if (zone.id === 'farmyard') {
    drawHills(ctx, zone, distance, vw);
    drawFarmyardProps(ctx, zone, distance, time, vw);
  }
  drawGround(ctx, zone, distance, vw);

  // Knife telegraphs: a glint and a warning on the ground.
  for (const tel of state.telegraphs) {
    const sx = tel.x - distance;
    const pulse = 0.5 + Math.sin(time * 18) * 0.5;
    ctx.fillStyle = `rgba(201, 58, 42, ${0.5 + pulse * 0.5})`;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('!', sx - 5, GROUND_Y - 58);
    ctx.strokeStyle = `rgba(201, 58, 42, ${0.5 + pulse * 0.4})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, GROUND_Y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  for (const item of state.items) {
    const sx = item.x - distance;
    if (sx < -240 || sx > vw + 240) continue;
    switch (item.kind) {
      case KIND.FENCE: drawFence(ctx, sx, item); break;
      case KIND.HAYBALE: drawHaybale(ctx, sx, item, time); break;
      case KIND.PUMPKIN: drawPumpkin(ctx, sx, item); break;
      case KIND.BEAM: drawBeam(ctx, sx, item); break;
      case KIND.MUD: drawMud(ctx, sx, item, time); break;
      case KIND.OVEN: drawOven(ctx, sx, item, time); break;
      case KIND.PAN: drawPan(ctx, sx, item); break;
      case KIND.KNIFE_FALLING: drawKnife(ctx, sx, item, true); break;
      case KIND.KNIFE_STUCK: drawKnife(ctx, sx, item, false); break;
      case KIND.KNIFE_THROWN:
        ctx.save();
        ctx.translate(sx + 20, item.y + 6);
        ctx.rotate(Math.sin(time * 20) * 0.4 - 0.4);
        ctx.fillStyle = '#d8dce2';
        ctx.fillRect(-20, -4, 34, 8);
        ctx.fillStyle = '#5f3620';
        ctx.fillRect(-28, -4, 10, 8);
        ctx.restore();
        break;
      case KIND.CORN: drawCorn(ctx, sx, item, time); break;
      case KIND.FEATHER: drawFeather(ctx, sx, item, time); break;
      case KIND.HAYSTACK: drawHaystack(ctx, sx, item, time, state.turkey.hiding); break;
      default: break;
    }
  }

  drawFarmer(ctx, state.farmer, state.turkey, time);
  drawTurkey(ctx, state.turkey, time);
}
