// Feathered Fugitive — the HUD (score, distance, hearts, the farmer gap)
// and the screens: title, paused, caught and escaped. Buttons are laid out
// in logical units so the main loop can hit-test mouse clicks on them.
import { GOAL_METRES, GROUND_Y, MAX_HEARTS, VIEW_HEIGHT } from './config.js';

export const BUTTONS = {
  start: { x: 0, y: 356, w: 260, h: 56 },
  restart: { x: 0, y: 356, w: 260, h: 56 },
};

function buttonRect(vw, which) {
  const b = BUTTONS[which];
  return { ...b, x: (vw - b.w) / 2 };
}

export function screenButtons(state, vw) {
  if (state.status === 'title') return [{ id: 'start', ...buttonRect(vw, 'start') }];
  if (state.status === 'caught' || state.status === 'escaped') {
    return [{ id: 'restart', ...buttonRect(vw, 'restart') }];
  }
  return [];
}

function drawButton(ctx, rect, label, hover) {
  ctx.fillStyle = hover ? '#ff9e1a' : '#e86a1a';
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7d2f1d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 37);
  ctx.textAlign = 'left';
}

function drawHearts(ctx, x, y, hearts) {
  for (let i = 0; i < MAX_HEARTS; i += 1) {
    const hx = x + i * 34;
    ctx.fillStyle = i < hearts ? '#c93a2a' : 'rgba(40,20,10,0.35)';
    ctx.beginPath();
    ctx.moveTo(hx + 12, y + 10);
    ctx.bezierCurveTo(hx, y - 4, hx - 12, y + 2, hx + 12, y + 20);
    ctx.bezierCurveTo(hx + 24, y + 2, hx + 24, y - 4, hx + 12, y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHud(ctx, state, vw, mouse) {
  const time = state.time;
  ctx.save();
  ctx.textAlign = 'left';

  // Score, top left.
  ctx.fillStyle = 'rgba(30, 16, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 12, 208, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SCORE', 26, 32);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 26, 58);
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`BEST ${Math.floor(Math.max(state.best, state.score))}`, 132, 32);

  // Distance bar, top centre: farmyard -> barn -> kitchen -> freedom.
  const barW = Math.min(420, vw * 0.42);
  const barX = (vw - barW) / 2;
  const barY = 20;
  ctx.fillStyle = 'rgba(30, 16, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(barX - 8, barY - 6, barW + 16, 46, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,224,0.25)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.roundRect(barX, barY, (barW * Math.min(1, state.metres / GOAL_METRES)), 14, 7);
  ctx.fill();
  for (const at of [500, 1000]) {
    const tx = barX + (barW * at) / GOAL_METRES;
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(tx - 1, barY - 2, 2, 18);
  }
  // The turkey marker and the forest gate at the end.
  const mx = barX + barW * Math.min(1, state.metres / GOAL_METRES);
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.arc(mx, barY + 7, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f6b2a';
  const tx = barX + barW - 2;
  ctx.beginPath();
  ctx.moveTo(tx, barY - 8);
  ctx.lineTo(tx - 7, barY + 6);
  ctx.lineTo(tx + 7, barY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(tx - 2, barY + 6, 4, 5);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${Math.floor(state.metres)}m / ${GOAL_METRES}m  ·  ${state.zone.name}`,
    barX + barW / 2,
    barY + 34,
  );
  ctx.textAlign = 'left';

  // Hearts and corn, top right.
  drawHearts(ctx, vw - 128, 16, state.hearts);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(vw - 104, 56, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7a2a';
  ctx.beginPath();
  ctx.ellipse(vw - 110, 62, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`${state.corn}`, vw - 88, 62);

  // The farmer gap bar, bottom left: how close the farmer is.
  const gap = state.farmer.gap;
  const gw = 220;
  const gx = 16;
  const gy = VIEW_HEIGHT - 46;
  ctx.fillStyle = 'rgba(30, 16, 8, 0.55)';
  ctx.beginPath();
  ctx.roundRect(gx - 8, gy - 22, gw + 16, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('FARMER', gx, gy - 6);
  ctx.fillStyle = 'rgba(255,246,224,0.25)';
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, 12, 6);
  ctx.fill();
  ctx.fillStyle = gap < 26 ? '#c93a2a' : gap < 55 ? '#e8a13c' : '#7fae4c';
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw * (gap / 100), 12, 6);
  ctx.fill();
  // A little farmer hat slides along the bar.
  const hatX = gx + gw * (1 - gap / 100);
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.ellipse(hatX, gy + 6, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (gap < 26 && Math.floor(time * 4) % 2 === 0) {
    ctx.fillStyle = '#ff5a3a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", gx + gw + 22, gy + 11);
  }

  // Hide prompt.
  if (state.hidePrompt && !state.turkey.hiding) {
    const pulse = 0.7 + Math.sin(time * 6) * 0.3;
    ctx.fillStyle = `rgba(255, 246, 224, ${pulse})`;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↓  HIDE IN THE HAY!  ↓', vw / 2, GROUND_Y - 150);
    ctx.textAlign = 'left';
  }

  // Centre banner (zone changes, LOST HIM, CLOSE!, HIDDEN!).
  if (state.banner && state.bannerTime > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerTime);
    ctx.font = 'bold 22px sans-serif';
    const bw = ctx.measureText(state.banner).width + 48;
    ctx.fillStyle = 'rgba(30, 16, 8, 0.6)';
    ctx.beginPath();
    ctx.roundRect((vw - bw) / 2, 84, bw, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, vw / 2, 112);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawStats(ctx, state, vw, y) {
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  const lines = [
    `Score  ${Math.floor(state.score)}      Distance  ${Math.floor(state.metres)}m`,
    `Corn  ${state.corn}      Feathers  ${state.feathers}      Hides  ${state.hides}`,
    `Time  ${Math.floor(state.endTime)}s      Best  ${Math.floor(Math.max(state.best, state.score))}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, vw / 2, y + i * 30));
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, state, vw, mouse) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 16, 8, 0.45)';
  ctx.fillRect(0, 0, vw, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('A THANKSGIVING ESCAPE', vw / 2, 84);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 62px sans-serif';
  ctx.fillText('FEATHERED', vw / 2, 148);
  ctx.fillText('FUGITIVE', vw / 2, 208);
  ctx.fillStyle = '#ffb37a';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText("Tom the turkey is on the menu tonight. Run, Tom, run!", vw / 2, 244);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '16px sans-serif';
  ctx.fillText('SPACE / CLICK — jump, again in the air to flap', vw / 2, 282);
  ctx.fillText('P — pause      M — mute      R — restart', vw / 2, 306);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Outrun the farmer from the farmyard to the forest gate —', vw / 2, 332);
  ctx.fillText('jump the fences and the oven, duck the beams, dodge the knives.', vw / 2, 352);
  const rect = buttonRect(vw, 'start');
  const hover = mouse && mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
  drawButton(ctx, rect, '▶  START THE RUN', hover);
  if (state.best > 0) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`Best score: ${Math.floor(state.best)}`, vw / 2, 448);
  } else if (Math.floor(state.time * 1.4) % 2 === 0) {
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Press SPACE or click START', vw / 2, 448);
  }
  ctx.restore();
}

export function drawPaused(ctx, vw) {
  ctx.save();
  ctx.fillStyle = 'rgba(30, 16, 8, 0.6)';
  ctx.fillRect(0, 0, vw, VIEW_HEIGHT);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', vw / 2, 210);
  ctx.font = '19px sans-serif';
  ctx.fillText('P or click to keep running  ·  R to restart', vw / 2, 252);
  ctx.restore();
}

export function drawCaught(ctx, state, vw, mouse) {
  ctx.save();
  ctx.fillStyle = 'rgba(60, 12, 6, 0.62)';
  ctx.fillRect(0, 0, vw, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb37a';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('CAUGHT!', vw / 2, 140);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px sans-serif';
  const reason = state.overReason === 'caught-gap'
    ? 'The farmer finally caught up with Tom…'
    : 'Tom took one tumble too many.';
  ctx.fillText(reason, vw / 2, 180);
  ctx.font = '19px sans-serif';
  ctx.fillText('Thanksgiving dinner is back on the menu — unless Tom runs again.', vw / 2, 212);
  drawStats(ctx, state, vw, 246);
  const rect = buttonRect(vw, 'restart');
  const hover = mouse && mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
  drawButton(ctx, rect, '↻  RUN AGAIN', hover);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Press R or click RUN AGAIN', vw / 2, 448);
  ctx.restore();
}

export function drawEscaped(ctx, state, vw, mouse) {
  ctx.save();
  // Falling leaves celebrate the escape.
  for (let i = 0; i < 26; i += 1) {
    const lx = ((i * 97 + state.endTime * 30) % (vw + 80)) - 40;
    const ly = ((i * 61 + state.time * 46) % (VIEW_HEIGHT + 40)) - 20;
    ctx.fillStyle = ['#d86a2a', '#e8a13c', '#7fae4c', '#ffd98a'][i % 4];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(state.time * 2 + i) * 0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(20, 40, 16, 0.55)';
  ctx.fillRect(0, 0, vw, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('ESCAPED!', vw / 2, 130);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('★  TOM IS PARDONED!  ★', vw / 2, 172);
  ctx.font = '19px sans-serif';
  ctx.fillText('He made it to the forest gate — no Thanksgiving dinner tonight.', vw / 2, 206);
  drawStats(ctx, state, vw, 240);
  const rect = buttonRect(vw, 'restart');
  const hover = mouse && mouse.x >= rect.x && mouse.x <= rect.x + rect.w && mouse.y >= rect.y && mouse.y <= rect.y + rect.h;
  drawButton(ctx, rect, '↻  RUN AGAIN', hover);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Press R or click RUN AGAIN', vw / 2, 448);
  ctx.restore();
}
