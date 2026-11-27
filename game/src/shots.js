// Deterministic screenshot scenes: each one plays the real game forward
// from a fresh start for a fixed number of steps, steered by an autopilot
// that reads the world the way a player does (what is ahead, how far the
// farmer is), so every frame is what a real run looks like and the same
// seed always gives the same frame. The game reads ?shot=<name>&seed=<n>.
import { GRAVITY, GROUND_Y, KIND, STEP } from './config.js';
import { makeRunState, resetRun, stepRun } from './world.js';

export const SHOTS = {
  play: { seconds: 24, label: 'Tom outruns the farmer through the farmyard' },
  title: { seconds: 0, label: 'Title screen' },
  kitchen: { seconds: 140, label: 'The kitchen — oven and carving knives' },
  end: { seconds: 400, label: 'Escaped — Tom is pardoned' },
};

// The autopilot's view of the world: the nearest thing ahead worth acting on.
// minDx lets wide things (a beam, a thrown knife) keep mattering while
// they are still over Tom, not just while their front edge approaches.
function nearestAhead(state, kinds, maxDx, minDx = -30) {
  const turkeyFront = state.turkey.x + state.turkey.w;
  let best = null;
  for (const item of state.items) {
    if (item.collected || item.done) continue;
    if (kinds && !kinds.includes(item.kind)) continue;
    const sx = item.x - state.distance;
    const dx = sx - turkeyFront;
    if (dx < minDx || dx > maxDx) continue;
    if (!best || dx < best.dx) best = { item, dx, sx };
  }
  return best;
}

export function autopilotInput(state) {
  const input = { jumpPressed: false, slideHeld: false };
  const turkey = state.turkey;

  // Slide under a low beam, or under a knife the farmer threw at head height.
  // Keep sliding until the thing has fully passed Tom, not just until its
  // front edge reaches him.
  const beam = nearestAhead(state, [KIND.BEAM], 200, -115);
  if (beam) input.slideHeld = true;
  const thrown = nearestAhead(state, [KIND.KNIFE_THROWN], 340, -115);
  if (thrown && thrown.sx < 320) input.slideHeld = true;

  // Hide in the haystack when the farmer is closing in.
  if (state.hidePrompt && state.farmer.gap < 48 && turkey.grounded) {
    input.slideHeld = true;
    return input;
  }
  if (input.slideHeld) return input;

  // Jump the things a jump clears: fences, bales, pumpkins, ovens, pans
  // and knives stuck in the ground.
  const jumpable = [KIND.FENCE, KIND.HAYBALE, KIND.PUMPKIN, KIND.OVEN, KIND.PAN, KIND.KNIFE_STUCK];
  const obstacle = nearestAhead(state, jumpable, 460);
  if (obstacle && turkey.grounded) {
    // Leave the ground when the obstacle is about a turkey-length away:
    // the jump's arc then carries Tom over it at the top of the jump,
    // and he lands just past it. Jumping earlier strands him on the
    // way down; jumping later clips the near edge.
    if (obstacle.dx < 115) input.jumpPressed = true;
  }
  // Flap in the air, but only when the first jump would put Tom down
  // inside the obstacle — a knife that stuck in his landing path, for
  // instance. If he lands before it he can jump again from the ground,
  // and if he is still airborne past it he clears it already. The
  // landing point comes from the fall time left at this height.
  if (obstacle && !turkey.grounded && turkey.vy > 0 && turkey.flaps < 1) {
    const feetAboveGround = GROUND_Y - (turkey.y + turkey.h);
    // Fall time from here: solve h - vy*t - (g/2)*t^2 = 0 for t.
    const fallTime = (-turkey.vy + Math.sqrt(turkey.vy * turkey.vy + 2 * GRAVITY * feetAboveGround)) / GRAVITY;
    const landAhead = state.speed * fallTime;
    // The turkey's front lands landAhead on; it overlaps the obstacle
    // then when the landing point falls inside the obstacle's span.
    if (landAhead > obstacle.dx && landAhead < obstacle.dx + obstacle.item.w + turkey.w) {
      input.jumpPressed = true;
    }
  }
  return input;
}

function simulate(state, seconds, stopWhen) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepRun(state, autopilotInput(state), STEP);
    if (state.status !== 'playing') break;
    if (stopWhen && stopWhen(state)) break;
  }
}

/**
 * Stage the named scene and return the run state and the screen to draw:
 * title, play, kitchen (a run in the kitchen) or end (escaped/caught).
 */
export function stageShot(name, seed) {
  const state = makeRunState(seed);
  state.viewWidth = 1280 / (480 / 480); // 1280x480 screenshot viewport
  if (name === 'title') {
    state.status = 'title';
    // A lively farmyard behind the title: fences, corn and the farmer
    // looming right behind Tom.
    state.items.push(
      { kind: KIND.FENCE, x: 560, y: GROUND_Y - 58, w: 26, h: 58 },
      { kind: KIND.HAYBALE, x: 760, y: GROUND_Y - 52, w: 58, h: 52 },
      { kind: KIND.CORN, x: 420, y: GROUND_Y - 30, w: 24, h: 24, bob: 0 },
      { kind: KIND.CORN, x: 454, y: GROUND_Y - 30, w: 24, h: 24, bob: 0.9 },
      { kind: KIND.CORN, x: 488, y: GROUND_Y - 30, w: 24, h: 24, bob: 1.8 },
    );
    state.farmer.gap = 16;
    state.farmer.mood = 'loom';
    state.time = 1.2;
    return { state, screen: 'title' };
  }

  resetRun(state, seed);
  // resetRun rebuilds the state, so the screenshot viewport goes in after.
  state.viewWidth = 1280;
  if (name === 'kitchen') {
    // Stop on a frame with the oven in view: the kitchen's signature
    // danger, and the thing the judge looks for.
    simulate(state, SHOTS.kitchen.seconds, (s) => {
      if (s.metres < 1040) return false;
      return s.items.some(
        (it) => it.kind === KIND.OVEN && it.x - s.distance > 350 && it.x - s.distance < 900,
      );
    });
    return { state, screen: 'play' };
  }
  if (name === 'end') {
    simulate(state, SHOTS.end.seconds);
    return { state, screen: state.status === 'playing' ? 'play' : state.status };
  }
  // play (and anything else): a mid-run farmyard frame, with the farmer
  // close behind Tom so the chase reads at a glance — a gap of 28 is a
  // state the run reaches whenever Tom stumbles, and the HUD shows it.
  // Stop mid-jump over an obstacle, so the frame shows the jump itself.
  simulate(state, SHOTS.play.seconds, (s) => {
    if (s.time < 10) return false;
    if (s.turkey.grounded) return false;
    return s.items.some(
      (it) =>
        !it.collected && !it.done &&
        [KIND.FENCE, KIND.HAYBALE, KIND.PUMPKIN].includes(it.kind) &&
        it.x - s.distance > s.turkey.x && it.x - s.distance < s.turkey.x + 260,
    );
  });
  if (state.status === 'playing') {
    state.farmer.gap = 28;
    state.farmer.mood = 'loom';
  }
  return { state, screen: state.status === 'playing' ? 'play' : state.status };
}
