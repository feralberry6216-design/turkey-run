// Deterministic screenshot scenes behind ?shot=title|play|kitchen|end.
// Each one plays the real rules forward from a fresh world, steered by a
// simple autopilot (jump the hurdle ahead, dodge the falling knife, dash
// when the farmer closes in), so every frame is what a real run looks like
// and the same seed always gives the same frame.

import { TURKEY_X } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

const STEP = 1 / 60;
const TITLE_SECONDS = 5;
const PLAY_SECONDS = 24;
const KITCHEN_DISTANCE = 720;
const LIMIT_SECONDS = 900;

/** Should the turkey jump now? A hurdle is close ahead, or a stuck knife is. */
function autopilot(world) {
  const turkey = world.turkey;
  if (!turkey.onGround) return { jump: false, duck: false, dash: world.gap < 40 };
  const lookAhead = world.speed * 0.5;
  for (const ob of world.obstacles) {
    if (ob.kind === 'puddle') continue;
    const gap = ob.x - TURKEY_X;
    if (gap > -10 && gap < lookAhead) return { jump: true, duck: false, dash: world.gap < 40 };
  }
  // A knife stuck in the ground is a hurdle like any other; a falling one
  // lands ahead of the turkey, so jumping at it would only help it.
  for (const kn of world.knives) {
    if (kn.stuck <= 0 || kn.done) continue;
    const gap = kn.x - TURKEY_X;
    if (gap > -10 && gap < lookAhead) return { jump: true, duck: false, dash: world.gap < 40 };
  }
  return { jump: false, duck: false, dash: world.gap < 40 };
}

function runFor(world, seconds, pilot) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(STEP, pilot ? autopilot(world) : { jump: false, duck: false, dash: false });
    if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) return events;
  }
  return 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Unknown names behave like the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    const events = runFor(world, PLAY_SECONDS, true);
    if (events & EVENT_ESCAPED) return { screen: SCREEN_ESCAPED, best: world.score };
    if (events & EVENT_CAUGHT) return { screen: SCREEN_CAUGHT, best: world.score };
    return { screen: SCREEN_PLAY, best: world.score };
  }
  if (name === 'kitchen') {
    const steps = Math.floor(LIMIT_SECONDS / STEP);
    let ended = 0;
    for (let i = 0; i < steps; i += 1) {
      const events = world.step(STEP, autopilot(world));
      if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) {
        ended = events;
        break;
      }
      if (world.distance >= KITCHEN_DISTANCE) break;
    }
    if (ended & EVENT_ESCAPED) return { screen: SCREEN_ESCAPED, best: world.score };
    if (ended & EVENT_CAUGHT) return { screen: SCREEN_CAUGHT, best: world.score };
    return { screen: SCREEN_PLAY, best: world.score };
  }
  if (name === 'end') {
    const events = runFor(world, LIMIT_SECONDS, false);
    if (events & EVENT_ESCAPED) return { screen: SCREEN_ESCAPED, best: world.score };
    return { screen: world.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: world.score };
  }
  runFor(world, TITLE_SECONDS, true);
  return { screen: SCREEN_TITLE, best: 0 };
}
