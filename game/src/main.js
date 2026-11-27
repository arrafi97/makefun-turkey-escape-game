// Feathered Fugitive — boot and the one loop: input is read every frame,
// the world advances in fixed 1/60 s steps, and the renderer paints what
// is there. The game moves between five screens: title, play, paused,
// caught and escaped.
//
// ?seed=N fixes the run's random pattern. ?shot=play|title|kitchen|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// and sets window.__turkeyShotDone for a screenshot.
import { BEST_KEY, STEP, VIEW_HEIGHT } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { makeRunState, resetRun, stepRun } from './world.js';
import { createRenderer } from './render.js';
import { drawCaught, drawEscaped, drawHud, drawPaused, drawTitle, screenButtons } from './hud.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const input = createInput(canvas, () => audio.unlock());
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts
    // this visit only.
  }
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function logicalMouse() {
  const scale = canvas.height / VIEW_HEIGHT;
  const m = input.mouse;
  return { x: m.x / scale, y: m.y / scale, clicked: m.clicked };
}

function clickHitsButton(state, vw) {
  const m = logicalMouse();
  if (!m.clicked) return null;
  for (const b of screenButtons(state, vw)) {
    if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) return b.id;
  }
  return null;
}

function announce(text) {
  status.textContent = text;
}

function playEventSounds(events, state) {
  for (const event of events) {
    switch (event) {
      case 'jump': audio.jump(); break;
      case 'flap': audio.jump(); break;
      case 'land': audio.land(); break;
      case 'corn': audio.corn(); break;
      case 'feather': audio.feather(); break;
      case 'nearmiss':
        audio.nearMiss();
        state.banner = 'CLOSE!  +25';
        state.bannerTime = 1;
        break;
      case 'hurt': audio.hurt(); break;
      case 'hide':
        audio.hide();
        state.banner = 'HIDDEN!  +50';
        state.bannerTime = 1.4;
        break;
      case 'losthim': audio.gobble(); break;
      case 'alarm': audio.alarm(); break;
      case 'whistle': audio.whistle(); break;
      case 'thud': audio.thud(); break;
      case 'escaped':
        audio.escaped();
        audio.stopMusic();
        break;
      case 'caught':
        audio.caught();
        audio.stopMusic();
        break;
      default: break;
    }
  }
}

function startRun(state, freshSeed) {
  resetRun(state, freshSeed);
  state.best = readBest();
  audio.unlock();
  audio.startMusic();
  audio.gobble();
  announce('Tom is running! Jump the fences, dodge the knives, outrun the farmer.');
}

// --- deterministic screenshot mode -------------------------------------------

if (shot) {
  const { state, screen } = stageShot(shot, seed);
  state.best = readBest();
  const vw = canvas.width / (canvas.height / VIEW_HEIGHT);
  renderer.draw(state, (ctx, scale, viewW) => {
    if (screen === 'title') drawTitle(ctx, state, viewW, null);
    else if (screen === 'caught') drawCaught(ctx, state, viewW, null);
    else if (screen === 'escaped') drawEscaped(ctx, state, viewW, null);
    else drawHud(ctx, state, viewW, null);
  });
  // Paint twice so any first-frame settling is done, then signal the
  // screenshot script.
  renderer.draw(state, (ctx, scale, viewW) => {
    if (screen === 'title') drawTitle(ctx, state, viewW, null);
    else if (screen === 'caught') drawCaught(ctx, state, viewW, null);
    else if (screen === 'escaped') drawEscaped(ctx, state, viewW, null);
    else drawHud(ctx, state, viewW, null);
  });
  window.__turkeyShotDone = true;
} else {
  // --- the live game ---------------------------------------------------------
  const state = makeRunState(seed);
  state.best = readBest();
  state.status = 'title';
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    const vw = canvas.width / (canvas.height / VIEW_HEIGHT);
    state.viewWidth = vw;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > MAX_FRAME) dt = MAX_FRAME;
    accumulator += dt;

    if (input.mutePressed) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }

    if (state.status === 'title') {
      state.time += dt;
      if (input.confirmPressed || clickHitsButton(state, vw) === 'start') {
        audio.click();
        startRun(state, Math.floor(Math.random() * 4294967296));
      }
    } else if (state.status === 'playing') {
      if (input.pausePressed) {
        state.status = 'paused';
        announce('Paused. Press P to keep running.');
      } else {
        while (accumulator >= STEP) {
          const events = stepRun(state, input, STEP);
          playEventSounds(events, state);
          accumulator -= STEP;
          if (state.status !== 'playing') break;
        }
        if (state.status === 'caught' || state.status === 'escaped') {
          if (Math.floor(state.score) > state.best) {
            state.best = Math.floor(state.score);
            saveBest(state.best);
          }
          announce(
            state.status === 'escaped'
              ? `Escaped! Tom is pardoned. Score ${Math.floor(state.score)}.`
              : `Caught! Score ${Math.floor(state.score)}. Press R to run again.`,
          );
        }
      }
    } else if (state.status === 'paused') {
      if (input.pausePressed || input.confirmPressed) {
        state.status = 'playing';
        announce('Tom is running!');
      } else if (input.restartPressed) {
        startRun(state, Math.floor(Math.random() * 4294967296));
      }
    } else if (state.status === 'caught' || state.status === 'escaped') {
      state.time += dt;
      if (input.restartPressed || clickHitsButton(state, vw) === 'restart') {
        audio.click();
        startRun(state, Math.floor(Math.random() * 4294967296));
      }
    }

    renderer.draw(state, (ctx, scale, viewW) => {
      if (state.status === 'playing') drawHud(ctx, state, viewW, logicalMouse());
      else if (state.status === 'title') drawTitle(ctx, state, viewW, logicalMouse());
      else if (state.status === 'paused') {
        drawHud(ctx, state, viewW, null);
        drawPaused(ctx, viewW);
      } else if (state.status === 'caught') drawCaught(ctx, state, viewW, logicalMouse());
      else if (state.status === 'escaped') drawEscaped(ctx, state, viewW, logicalMouse());
    });
    input.endFrame();
  }
  requestAnimationFrame(frame);
}
