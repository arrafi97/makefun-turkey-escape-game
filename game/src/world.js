// Feathered Fugitive — the run itself: level generation, the step function,
// collisions, the farmer gap, scoring and the win/lose conditions.
// Everything here runs on fixed 1/60 s steps so a seeded run is identical
// every time, which is what the deterministic screenshots rely on.
import {
  BASE_SPEED,
  GOAL_METRES,
  GROUND_Y,
  KIND,
  MAX_HEARTS,
  MAX_SPEED,
  OBSTACLE_DEFS,
  SPEED_PER_METRE,
  START_GAP,
  STEP,
  TURKEY_H,
  TURKEY_W,
  UNITS_PER_METRE,
  zoneAt,
} from './config.js';
import { createRandom } from './rng.js';
import { hideTurkey, makeTurkey, updateTurkey } from './turkey.js';
import { makeFarmer, startSearch, updateFarmer } from './farmer.js';

const SPAWN_AHEAD = 1500;

export function makeRunState(seed) {
  const rng = createRandom(seed);
  return {
    seed,
    rng,
    time: 0,
    distance: 0,
    metres: 0,
    speed: BASE_SPEED,
    viewWidth: 960,
    status: 'title',
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    items: [],
    telegraphs: [],
    hearts: MAX_HEARTS,
    score: 0,
    corn: 0,
    feathers: 0,
    nearMisses: 0,
    hides: 0,
    best: 0,
    zone: zoneAt(0),
    banner: null,
    bannerTime: 0,
    shake: 0,
    flash: 0,
    stumbleSlow: 0,
    inMud: false,
    spawnCursor: 700,
    nextKnifeAt: 3,
    lostHimArmed: true,
    hidePrompt: false,
    events: [],
    overReason: null,
    endTime: 0,
  };
}

export function resetRun(state, seed) {
  const fresh = makeRunState(seed);
  Object.assign(state, fresh);
  state.status = 'playing';
}

// Spacing rule the whole level is built on: one jump carries Tom at most
// ~415 units (top speed), and he leaves the ground when an obstacle is
// 115 ahead — so solid obstacles sit at least 380 apart, and patterns sit
// at least 380 past the previous pattern's last obstacle. Closer than
// that, a jump's landing point falls inside the next obstacle; further,
// Tom lands, then jumps it cleanly.
function spawnPattern(state, x) {
  const rng = state.rng;
  const zone = zoneAt(state.metres);
  const items = state.items;
  const roll = rng.next();
  let end = x;

  function place(item) {
    items.push(item);
    end = Math.max(end, item.x + (item.w || 0));
    return item;
  }

  if (zone.id === 'farmyard') {
    if (roll < 0.24) {
      place({ kind: KIND.FENCE, x, y: GROUND_Y - 58, ...OBSTACLE_DEFS[KIND.FENCE] });
      cornArc(state, x - 30);
    } else if (roll < 0.44) {
      place({ kind: KIND.HAYBALE, x, y: GROUND_Y - 52, ...OBSTACLE_DEFS[KIND.HAYBALE] });
      cornArc(state, x - 20);
    } else if (roll < 0.58) {
      place({ kind: KIND.PUMPKIN, x, y: GROUND_Y - 40, ...OBSTACLE_DEFS[KIND.PUMPKIN] });
    } else if (roll < 0.72) {
      place({ kind: KIND.MUD, x, y: GROUND_Y - 10, ...OBSTACLE_DEFS[KIND.MUD] });
      cornRow(state, x + 130);
    } else if (roll < 0.84) {
      place({ kind: KIND.HAYSTACK, x, y: GROUND_Y - 64, w: 84, h: 64 });
      cornRow(state, x + 120);
    } else {
      place({ kind: KIND.FENCE, x, y: GROUND_Y - 58, ...OBSTACLE_DEFS[KIND.FENCE] });
      place({ kind: KIND.HAYBALE, x: x + 380, y: GROUND_Y - 52, ...OBSTACLE_DEFS[KIND.HAYBALE] });
    }
  } else if (zone.id === 'barn') {
    if (roll < 0.26) {
      place({ kind: KIND.BEAM, x, y: GROUND_Y - 110, w: 46, h: 64 });
      cornRow(state, x + 120);
    } else if (roll < 0.46) {
      place({ kind: KIND.HAYBALE, x, y: GROUND_Y - 52, ...OBSTACLE_DEFS[KIND.HAYBALE] });
      cornArc(state, x - 20);
    } else if (roll < 0.62) {
      place({ kind: KIND.MUD, x, y: GROUND_Y - 10, ...OBSTACLE_DEFS[KIND.MUD] });
      place({ kind: KIND.PUMPKIN, x: x + 380, y: GROUND_Y - 40, ...OBSTACLE_DEFS[KIND.PUMPKIN] });
    } else if (roll < 0.76) {
      place({ kind: KIND.HAYSTACK, x, y: GROUND_Y - 64, w: 84, h: 64 });
    } else if (roll < 0.88) {
      place({ kind: KIND.FENCE, x, y: GROUND_Y - 58, ...OBSTACLE_DEFS[KIND.FENCE] });
      place({ kind: KIND.BEAM, x: x + 380, y: GROUND_Y - 110, w: 46, h: 64 });
    } else {
      place({ kind: KIND.PUMPKIN, x, y: GROUND_Y - 40, ...OBSTACLE_DEFS[KIND.PUMPKIN] });
      place({ kind: KIND.PUMPKIN, x: x + 380, y: GROUND_Y - 40, ...OBSTACLE_DEFS[KIND.PUMPKIN] });
    }
  } else {
    // The kitchen: the oven, hot pans and the carving knives.
    if (roll < 0.3) {
      place({ kind: KIND.OVEN, x, y: GROUND_Y - 92, ...OBSTACLE_DEFS[KIND.OVEN] });
      cornArc(state, x - 40);
    } else if (roll < 0.5) {
      place({ kind: KIND.PAN, x, y: GROUND_Y - 34, ...OBSTACLE_DEFS[KIND.PAN] });
      place({ kind: KIND.OVEN, x: x + 380, y: GROUND_Y - 92, ...OBSTACLE_DEFS[KIND.OVEN] });
    } else if (roll < 0.66) {
      place({ kind: KIND.BEAM, x, y: GROUND_Y - 110, w: 46, h: 64 });
      cornRow(state, x + 120);
    } else if (roll < 0.82) {
      place({ kind: KIND.HAYBALE, x, y: GROUND_Y - 52, ...OBSTACLE_DEFS[KIND.HAYBALE] });
      cornArc(state, x - 20);
    } else {
      place({ kind: KIND.PAN, x, y: GROUND_Y - 34, ...OBSTACLE_DEFS[KIND.PAN] });
      place({ kind: KIND.PAN, x: x + 380, y: GROUND_Y - 34, ...OBSTACLE_DEFS[KIND.PAN] });
    }
  }

  // A golden feather floats high over the run now and then — jump for it.
  if (rng.chance(0.1)) {
    items.push({ kind: KIND.FEATHER, x: x + rng.range(60, 200), y: GROUND_Y - 190, w: 26, h: 26 });
  }
  return end;
}

function cornArc(state, x) {
  for (let i = 0; i < 4; i += 1) {
    const cx = x + i * 34;
    const cy = GROUND_Y - 118 + Math.abs(i - 1.5) * 26;
    state.items.push({ kind: KIND.CORN, x: cx, y: cy, w: 24, h: 24, bob: i * 0.7 });
  }
}

function cornRow(state, x) {
  for (let i = 0; i < 3; i += 1) {
    state.items.push({ kind: KIND.CORN, x: x + i * 34, y: GROUND_Y - 30, w: 24, h: 24, bob: i * 0.9 });
  }
}

function ensureSpawned(state) {
  const ahead = state.distance + state.viewWidth + SPAWN_AHEAD;
  while (state.spawnCursor < ahead) {
    const end = spawnPattern(state, state.spawnCursor);
    const gap = state.rng.range(380, 640) * (state.speed > 380 ? 1.15 : 1);
    state.spawnCursor = end + gap;
  }
}

// --- the step ---------------------------------------------------------------

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function stepRun(state, input, dt = STEP) {
  state.events = [];
  if (state.status !== 'playing') return state.events;
  state.time += dt;

  const turkey = state.turkey;

  // Hiding freezes the world while the farmer searches the haystack.
  if (turkey.hiding) {
    updateTurkey(turkey, input, dt, state.events);
    updateFarmer(state.farmer, state, dt);
    if (!turkey.hiding && state.farmer.mood === 'search') {
      // The farmer gives up and Tom slips out the back of the haystack.
      state.farmer.mood = 'chase';
    }
    return state.events;
  }

  if (state.stumbleSlow > 0) state.stumbleSlow -= dt;
  const slowFactor = state.stumbleSlow > 0 ? 0.55 : 1;
  state.speed = Math.min(MAX_SPEED, BASE_SPEED + state.metres * SPEED_PER_METRE);
  // Mud drags Tom down while he wades through it.
  const runSpeed = state.speed * slowFactor * (state.inMud ? 0.55 : 1);

  updateTurkey(turkey, input, dt, state.events);

  // The farmer's gap and mood.
  updateFarmer(state.farmer, state, dt);
  if (state.events.includes('caught')) {
    endRun(state, 'caught-gap');
    return state.events;
  }

  // "Lost him!" — Tom opens a big lead and the farmer falls behind.
  if (state.farmer.gap >= 95 && state.lostHimArmed) {
    state.lostHimArmed = false;
    state.score += 100;
    state.farmer.gap = 80;
    state.banner = 'LOST HIM!  +100';
    state.bannerTime = 2;
    state.events.push('losthim');
  }
  if (state.farmer.gap < 70) state.lostHimArmed = true;
  if (state.farmer.gap < 26 && !state._alarmPlayed) {
    state._alarmPlayed = true;
    state.events.push('alarm');
  }
  if (state.farmer.gap > 40) state._alarmPlayed = false;

  // Scroll the world.
  state.distance += runSpeed * dt;
  state.metres = state.distance / UNITS_PER_METRE;
  state.score += (runSpeed * dt) / UNITS_PER_METRE;

  // Zone changes get a banner.
  const zone = zoneAt(state.metres);
  if (zone.id !== state.zone.id) {
    state.zone = zone;
    state.banner = `${zone.name} — ${zone.hint}`;
    state.bannerTime = 3;
    state.events.push('zone');
  }
  if (state.bannerTime > 0) state.bannerTime -= dt;

  ensureSpawned(state);

  // Kitchen knives: a glint warns where one will fall, then it drops.
  if (state.zone.id === 'kitchen') {
    state.nextKnifeAt -= dt;
    if (state.nextKnifeAt <= 0) {
      state.nextKnifeAt = state.rng.range(2.8, 4.2);
      // The knife must stick well ahead of Tom — at least 130 units past
      // where he will be when it lands — so he always has room to jump it
      // instead of finding it under his feet. And it must not land just
      // before another obstacle, where the jump over the knife would put
      // him down inside that obstacle: shift it past any such obstacle.
      let tx = state.distance + 200 + state.speed * 1.17 + state.rng.range(130, 260);
      for (let tries = 0; tries < 3; tries += 1) {
        const clash = state.items.find(
          (it) =>
            !it.collected && !it.done &&
            [KIND.FENCE, KIND.HAYBALE, KIND.PUMPKIN, KIND.BEAM, KIND.OVEN, KIND.PAN].includes(it.kind) &&
            it.x >= tx + 220 && it.x <= tx + 362,
        );
        if (!clash) break;
        tx = clash.x + (clash.w || 0) + 150;
      }
      state.telegraphs.push({ x: tx, t: 0.75 });
      state.events.push('whistle');
    }
  }
  for (const tel of state.telegraphs) tel.t -= dt;
  for (const tel of state.telegraphs.filter((t) => t.t <= 0)) {
    state.items.push({ kind: KIND.KNIFE_FALLING, x: tel.x, y: -50, w: 16, h: 52, vy: 980 });
  }
  state.telegraphs = state.telegraphs.filter((t) => t.t > 0);

  // The farmer hurls a knife when Tom is close enough to tempt him.
  if (
    (state.zone.id === 'barn' || state.zone.id === 'kitchen') &&
    state.farmer.gap < 55 &&
    state.farmer.throwCooldown <= 0
  ) {
    state.farmer.throwCooldown = state.rng.range(5, 8);
    state.items.push({
      kind: KIND.KNIFE_THROWN,
      x: state.distance - 60,
      y: GROUND_Y - 48,
      w: 40,
      h: 12,
      vx: runSpeed + 300,
    });
    state.events.push('whistle');
  }

  // Move and resolve the items.
  const turkeyBox = { x: turkey.x, y: turkey.y, w: TURKEY_W, h: turkey.h };
  state.inMud = false;
  state.hidePrompt = false;

  for (const item of state.items) {
    if (item.kind === KIND.KNIFE_FALLING) {
      item.y += item.vy * dt;
      if (item.y >= GROUND_Y - 46) {
        item.y = GROUND_Y - 46;
        item.kind = KIND.KNIFE_STUCK;
        item.w = 14;
        item.h = 46;
        item.stuckTime = 1.6;
        state.events.push('thud');
      }
      continue;
    }
    if (item.kind === KIND.KNIFE_THROWN) {
      item.x += item.vx * dt;
      continue;
    }
    if (item.kind === KIND.KNIFE_STUCK) {
      item.stuckTime -= dt;
      continue;
    }
  }

  for (const item of state.items) {
    if (item.collected || item.done) continue;
    const screenX = item.x - state.distance;
    if (screenX < -220 || screenX > state.viewWidth + 260) continue;
    const box = { x: screenX, y: item.y, w: item.w, h: item.h };

    if (item.kind === KIND.CORN || item.kind === KIND.FEATHER) {
      const bobY = box.y + Math.sin(state.time * 3 + (item.bob || 0)) * 4;
      if (boxesOverlap(turkeyBox, { ...box, y: bobY })) {
        item.collected = true;
        if (item.kind === KIND.CORN) {
          state.corn += 1;
          state.score += 50;
          state.farmer.gap = Math.min(100, state.farmer.gap + 4);
          state.events.push('corn');
        } else {
          state.feathers += 1;
          state.score += 150;
          if (state.hearts < MAX_HEARTS) state.hearts += 1;
          state.events.push('feather');
        }
      }
      continue;
    }

    if (item.kind === KIND.HAYSTACK) {
      if (Math.abs(screenX + item.w / 2 - (turkey.x + TURKEY_W / 2)) < 90 && turkey.grounded) {
        state.hidePrompt = true;
        if (input.slideHeld && state.farmer.gap < 80) {
          hideTurkey(turkey, 2.5);
          startSearch(state.farmer, 2.5);
          state.hides += 1;
          state.score += 50;
          state.events.push('hide');
          item.done = true;
        }
      }
      continue;
    }

    if (item.kind === KIND.MUD) {
      if (turkey.grounded && turkey.x + TURKEY_W > screenX + 6 && turkey.x < screenX + item.w - 6) {
        state.inMud = true;
      }
      continue;
    }

    // Solid obstacles: a hit costs a heart and lets the farmer close in.
    if (boxesOverlap(turkeyBox, box)) {
      if (turkey.invulnerable > 0) continue;
      state.lastHit = item.kind;
      stumble(state);
      // The obstacle is spent, and the brief invulnerability keeps one
      // hit from chaining into the next.
      item.done = true;
      if (state.hearts <= 0) {
        endRun(state, 'caught-hearts');
        return state.events;
      }
      continue;
    }

    // Near miss: cleared a jumpable obstacle in the air, close above it.
    if (
      !item.passed &&
      !item.done &&
      item.kind !== KIND.BEAM &&
      screenX + item.w < turkey.x &&
      !turkey.grounded &&
      turkey.y + turkey.h < item.y + 30
    ) {
      item.passed = true;
      state.nearMisses += 1;
      state.score += 25;
      state.events.push('nearmiss');
    }
    if (screenX + item.w < turkey.x) item.passed = true;
  }

  // Drop items far behind and spent knives.
  state.items = state.items.filter((item) => {
    if (item.collected || item.done) return false;
    if (item.kind === KIND.KNIFE_STUCK && item.stuckTime <= 0) return false;
    if (item.kind === KIND.KNIFE_THROWN && item.x - state.distance > state.viewWidth + 200) return false;
    if (item.x - state.distance < -320) return false;
    return true;
  });

  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 3);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.5);

  // Freedom: the forest gate at the end of the kitchen.
  if (state.metres >= GOAL_METRES) {
    endRun(state, 'escaped');
  }
  return state.events;
}

function stumble(state) {
  state.hearts -= 1;
  state.turkey.invulnerable = 1.5;
  state.farmer.gap = Math.max(0, state.farmer.gap - 25);
  state.stumbleSlow = 0.8;
  state.shake = 1;
  state.flash = 1;
  state.events.push('hurt');
}

function endRun(state, reason) {
  state.overReason = reason;
  state.endTime = state.time;
  state.status = reason === 'escaped' ? 'escaped' : 'caught';
  state.events.push(reason === 'escaped' ? 'escaped' : 'caught');
  if (state.score > state.best) state.best = Math.floor(state.score);
}
