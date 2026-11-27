// Tom the turkey: his run cycle, jump, slide and hide. The player never
// moves sideways — the world scrolls past him — so this file owns his
// vertical motion, his pose and the little comic details (wattle wobble,
// tail fan when he jumps, dust when he lands). He can flap once in the
// air: a second, smaller jump for clearing a second obstacle close behind
// the first.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, TURKEY_H, TURKEY_SLIDE_H, TURKEY_W } from './config.js';

const FLAP_VELOCITY = -780;

export function makeTurkey() {
  return {
    x: 200,
    y: GROUND_Y - TURKEY_H,
    w: TURKEY_W,
    h: TURKEY_H,
    vy: 0,
    grounded: true,
    sliding: false,
    hiding: false,
    hideTime: 0,
    invulnerable: 0,
    flaps: 0,
    runPhase: 0,
    squash: 0,
    dust: [],
  };
}

export function updateTurkey(turkey, input, dt, events) {
  turkey.runPhase += dt * 11;
  if (turkey.squash > 0) turkey.squash = Math.max(0, turkey.squash - dt * 6);
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.hiding) {
    turkey.hideTime -= dt;
    if (turkey.hideTime <= 0) turkey.hiding = false;
    return;
  }

  turkey.sliding = input.slideHeld && turkey.grounded;
  if (input.jumpPressed && turkey.grounded && !turkey.sliding) {
    turkey.vy = JUMP_VELOCITY;
    turkey.grounded = false;
    turkey.sliding = false;
    turkey.flaps = 0;
    events.push('jump');
  } else if (input.jumpPressed && !turkey.grounded && turkey.flaps < 1 && turkey.vy > -100) {
    // One wing-flap in the air: a smaller second jump.
    turkey.vy = FLAP_VELOCITY;
    turkey.flaps += 1;
    events.push('flap');
  }
  if (!turkey.grounded) {
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - turkey.h) {
      turkey.y = GROUND_Y - turkey.h;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.squash = 1;
      events.push('land');
    }
  }
  // Recompute the slide after landing: a turkey that touches down right
  // under a beam must duck in the same step, not the next one.
  turkey.sliding = input.slideHeld && turkey.grounded;
  turkey.h = turkey.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  if (turkey.sliding) turkey.y = GROUND_Y - turkey.h;

  // Dust puffs while running and on landing.
  if (turkey.grounded && !turkey.sliding && Math.random() < dt * 6) {
    turkey.dust.push({ x: turkey.x + 6, y: GROUND_Y - 2, life: 0.5, max: 0.5 });
  }
  for (const puff of turkey.dust) puff.life -= dt;
  turkey.dust = turkey.dust.filter((puff) => puff.life > 0);
}

export function hideTurkey(turkey, seconds) {
  turkey.hiding = true;
  turkey.hideTime = seconds;
  turkey.sliding = false;
  turkey.y = GROUND_Y - TURKEY_H;
  turkey.vy = 0;
  turkey.grounded = true;
}
