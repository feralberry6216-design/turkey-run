// Turkey Run — The Great Escape. The loop, the screens and the wiring:
// input and sound feed the world, the renderer draws it every frame.

import { VIEW } from './config.js';
import { World, EVENT_HIT, EVENT_PICKUP, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_KNIFE } from './world.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import {
  drawFrame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_CAUGHT,
  SCREEN_ESCAPED, START_BUTTON, RESTART_BUTTON,
} from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? Math.floor(seedParam) : (Date.now() % 2147483647);

const world = new World(seed);
const input = new Input(canvas);
const sounds = new SoundBank();
let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('turkey-run-best') ?? 0) || 0;
} catch {
  best = 0;
}
let muted = false;
let lastTime = 0;

function saveBest() {
  if (world.score > best) {
    best = Math.floor(world.score);
    try {
      window.localStorage.setItem('turkey-run-best', String(best));
    } catch {
      // Private mode: the score just does not persist.
    }
  }
}

function startRun() {
  sounds.ensure();
  world.reset();
  screen = SCREEN_PLAY;
  sounds.startMusic();
  input.clear();
}

function endRun(escaped) {
  screen = escaped ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  sounds.stopMusic();
  saveBest();
  if (escaped) sounds.win();
  else sounds.lose();
}

function inButton(x, y, button) {
  return x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

input.onTap = (x, y) => {
  if (screen === SCREEN_TITLE) {
    if (inButton(x, y, START_BUTTON)) startRun();
  } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    if (inButton(x, y, RESTART_BUTTON)) startRun();
  } else if (screen === SCREEN_PAUSE) {
    screen = SCREEN_PLAY;
  }
};

function handleEvents(events) {
  if (events & EVENT_PICKUP) sounds.corn();
  if (events & EVENT_HIT) sounds.thud();
  if (events & EVENT_KNIFE) sounds.knifeWhistle();
  if (events & EVENT_CAUGHT) endRun(false);
  else if (events & EVENT_ESCAPED) endRun(true);
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
  lastTime = time;

  if (input.takeMute()) {
    muted = sounds.toggleMute();
  }
  if (screen === SCREEN_TITLE) {
    // The title plays over a live demo run behind the overlay. The demo's
    // own stumbles are ignored: it simply restarts when it is caught.
    const demo = { jump: false, duck: false, dash: false };
    if (world.over || world.escaped) world.reset();
    world.step(dt, demo);
    if (world.over || world.escaped) world.reset();
    if (input.takeAny()) startRun();
  } else if (screen === SCREEN_PLAY) {
    if (input.takePause()) {
      screen = SCREEN_PAUSE;
      sounds.stopMusic();
    } else {
      const actions = {
        jump: input.takeJump(),
        duck: input.held.duck,
        dash: input.takeDash(),
      };
      if (actions.jump) sounds.jump();
      if (actions.dash) sounds.dash();
      handleEvents(world.step(dt, actions));
    }
  } else if (screen === SCREEN_PAUSE) {
    if (input.takePause() || input.takeAny()) {
      screen = SCREEN_PLAY;
      sounds.startMusic();
    }
  } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    if (input.takeJump() || input.takeAny()) startRun();
  }
  input.clear();
  drawFrame(ctx, world, screen, best, muted);
  window.requestAnimationFrame(frame);
}

// Screenshot mode: stage one deterministic scene, draw it once, stop.
// Used by the maker to take the entry's screenshots: ?shot=title|play|kitchen|end&seed=1
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  drawFrame(ctx, world, staged.screen, staged.best, false);
  document.title = `Turkey Run — shot ${shot}`;
} else {
  window.requestAnimationFrame((time) => {
    lastTime = time;
    window.requestAnimationFrame(frame);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSE;
      sounds.stopMusic();
    }
  });
}
