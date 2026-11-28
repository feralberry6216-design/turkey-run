// The run itself: physics, spawning, collisions, the farmer's chase and the
// three stages from farmyard to kitchen. Rendering never touches this file.

import {
  VIEW, GROUND_Y, ESCAPE_DISTANCE, GRAVITY, JUMP_SPEED, DASH_SPEED, DASH_TIME,
  START_SPEED, MAX_SPEED, TURKEY_X, TURKEY, FARMER, STAGES, SCORES,
  LIVES_START, INVINCIBLE_TIME,
} from './config.js';
import { makeRandom, pickWeighted } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_KNIFE = 16;

const OBSTACLE_SIZE = {
  hay: { w: 74, h: 48 },
  fence: { w: 58, h: 56 },
  oven: { w: 96, h: 88 },
  puddle: { w: 96, h: 16 },
};

function stageFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance >= STAGES[i].from) index = i;
  }
  return index;
}

export class World {
  constructor(seed = 20261128) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.random = makeRandom(this.seed);
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.lives = LIVES_START;
    this.gap = FARMER.startGap;
    this.speed = START_SPEED;
    this.scrollX = 0;
    this.turkey = { y: GROUND_Y - TURKEY.height, vy: 0, onGround: true, ducking: false, runPhase: 0, dashing: 0 };
    this.obstacles = [];
    this.pickups = [];
    this.knives = [];
    this.particles = [];
    this.invincible = 0;
    this.stageIndex = 0;
    this.nextSpawnAt = 12;
    this.inPuddle = false;
    this.alarmPlayed = false;
    this.over = false;
    this.escaped = false;
    this.cause = '';
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  farmerX() {
    return TURKEY_X - 60 - this.gap * 1.6;
  }

  spawnPattern() {
    const stage = this.stage;
    const kind = pickWeighted(this.random, stage.weights);
    const x = VIEW.width + 60;
    if (kind === 'corn') {
      const n = 3 + Math.floor(this.random() * 3);
      const arc = this.random() < 0.5;
      for (let i = 0; i < n; i += 1) {
        this.pickups.push({
          kind: 'corn', x: x + i * 44,
          y: arc ? GROUND_Y - 150 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 46 : GROUND_Y - 30,
          w: 26, h: 26, taken: false, bob: this.random() * 6,
        });
      }
      return;
    }
    if (kind === 'pie' || kind === 'feather') {
      this.pickups.push({
        kind, x, y: GROUND_Y - 150, w: 34, h: 30, taken: false, bob: this.random() * 6,
      });
      return;
    }
    if (kind === 'knife') {
      // Aim well ahead of the turkey: the blade lands in front of it and
      // sticks in the ground as a hurdle to jump, never on top of the bird.
      const targetX = TURKEY_X + 300 + this.random() * 300;
      this.knives.push({ x: targetX, y: -90, vy: 0, w: 26, h: 74, stuck: 0, done: false });
      return;
    }
    const size = OBSTACLE_SIZE[kind];
    this.obstacles.push({ kind, x, y: GROUND_Y - size.h, w: size.w, h: size.h, hit: false });
    // A second low hurdle sometimes trails a hay bale, for a double jump.
    if (kind === 'hay' && this.random() < 0.35) {
      this.obstacles.push({ kind: 'fence', x: x + 280, y: GROUND_Y - 56, w: 58, h: 56, hit: false });
    }
  }

  burst(x, y, colour, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x, y, vx: (this.random() - 0.5) * 260, vy: -this.random() * 260 - 40,
        life: 0.5 + this.random() * 0.4, max: 0.9, colour, size: 3 + this.random() * 4,
      });
    }
  }

  step(dt, actions) {
    if (this.over || this.escaped) return EVENT_NONE;
    let events = EVENT_NONE;
    this.time += dt;

    // Speed grows with distance and stage; dash adds a burst.
    const target = Math.min(MAX_SPEED, START_SPEED + this.distance * 0.32 + this.stageIndex * 30);
    this.speed = target;
    let move = this.speed * dt;
    if (this.turkey.dashing > 0) {
      this.turkey.dashing -= dt;
      move += DASH_SPEED * dt;
      this.gap = Math.min(100, this.gap + FARMER.dashGainPerSec * dt);
    }
    if (actions.dash && this.turkey.dashing <= 0 && this.turkey.onGround) {
      this.turkey.dashing = DASH_TIME;
      move += DASH_SPEED * dt;
    }

    // Vertical physics.
    const turkey = this.turkey;
    turkey.ducking = actions.duck && turkey.onGround;
    if (actions.jump && turkey.onGround) {
      turkey.vy = -JUMP_SPEED;
      turkey.onGround = false;
    }
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    const floor = GROUND_Y - (turkey.ducking ? TURKEY.duckHeight : TURKEY.height);
    if (turkey.y >= floor) {
      turkey.y = floor;
      turkey.vy = 0;
      turkey.onGround = true;
    }
    turkey.runPhase += dt * (turkey.onGround ? this.speed / 34 : 0);

    this.distance += move / 50;
    this.score += (move / 50) * SCORES.metre;
    this.scrollX += move;
    this.stageIndex = stageFor(this.distance);

    // Spawning ahead of the run.
    while (this.distance >= this.nextSpawnAt) {
      this.spawnPattern();
      const gap = this.stage.spawnGap;
      this.nextSpawnAt += gap[0] + this.random() * (gap[1] - gap[0]);
    }

    // Move everything left with the world.
    for (const ob of this.obstacles) ob.x -= move;
    for (const pk of this.pickups) pk.x -= move;
    for (const kn of this.knives) {
      // A falling knife drifts with the run; once it sticks in the ground it
      // rides the ground at full speed, like every other obstacle.
      kn.x -= kn.stuck > 0 ? move : move * 0.55;
      if (kn.stuck <= 0) {
        kn.vy += 2400 * dt;
        kn.y += kn.vy * dt;
        if (kn.y >= GROUND_Y - kn.h) {
          kn.y = GROUND_Y - kn.h;
          kn.stuck = 1.6;
        }
      } else {
        kn.stuck -= dt;
        if (kn.stuck <= 0) kn.done = true;
      }
    }
    this.obstacles = this.obstacles.filter((ob) => ob.x + ob.w > -80);
    this.pickups = this.pickups.filter((pk) => pk.x + pk.w > -80 && !pk.taken);
    this.knives = this.knives.filter((kn) => !kn.done && kn.x + kn.w > -80);

    // Particles.
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // Turkey hitbox.
    const tH = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    const tBox = { x: TURKEY_X + 6, y: turkey.y + 4, w: TURKEY.width - 14, h: tH - 6 };

    // Puddles slow the run and let the farmer gain.
    this.inPuddle = false;
    for (const ob of this.obstacles) {
      if (ob.kind !== 'puddle') continue;
      if (tBox.x < ob.x + ob.w && tBox.x + tBox.w > ob.x && tBox.y + tBox.h > ob.y) {
        this.inPuddle = true;
        this.gap = Math.max(0, this.gap - FARMER.puddleCostPerSec * dt);
      }
    }

    // Pickups.
    for (const pk of this.pickups) {
      if (pk.taken) continue;
      if (tBox.x < pk.x + pk.w && tBox.x + tBox.w > pk.x && tBox.y < pk.y + pk.h && tBox.y + tBox.h > pk.y) {
        pk.taken = true;
        if (pk.kind === 'corn') {
          this.score += SCORES.corn;
          this.gap = Math.min(100, this.gap + FARMER.cornGain);
        } else if (pk.kind === 'pie') {
          this.score += SCORES.pie;
        } else if (pk.kind === 'feather') {
          this.score += SCORES.feather;
          this.lives = Math.min(4, this.lives + 1);
        }
        this.burst(pk.x + pk.w / 2, pk.y + pk.h / 2, pk.kind === 'corn' ? '#ffd94a' : '#ff9d5c', 10);
        events |= EVENT_PICKUP;
      }
    }

    // Obstacle hits.
    if (this.invincible > 0) this.invincible -= dt;
    for (const ob of this.obstacles) {
      if (ob.hit || ob.kind === 'puddle') continue;
      if (tBox.x < ob.x + ob.w - 6 && tBox.x + tBox.w > ob.x + 6 && tBox.y + tBox.h > ob.y + 8) {
        ob.hit = true;
        if (this.invincible <= 0) {
          this.lives -= 1;
          this.gap = Math.max(0, this.gap - FARMER.stumbleCost);
          this.invincible = INVINCIBLE_TIME;
          this.burst(TURKEY_X + 30, turkey.y + 20, '#c0392b', 14);
          events |= EVENT_HIT;
        }
      }
    }

    // Falling knives.
    for (const kn of this.knives) {
      if (kn.done) continue;
      if (tBox.x < kn.x + kn.w && tBox.x + tBox.w > kn.x && tBox.y < kn.y + kn.h && tBox.y + tBox.h > kn.y + 10) {
        kn.done = true;
        if (this.invincible <= 0) {
          this.lives -= 1;
          this.gap = Math.max(0, this.gap - FARMER.stumbleCost);
          this.invincible = INVINCIBLE_TIME;
          this.burst(TURKEY_X + 30, turkey.y + 20, '#c0392b', 14);
          events |= EVENT_HIT;
        }
      } else if (kn.y < 40 && kn.vy > 0 && !kn.warned) {
        kn.warned = true;
        events |= EVENT_KNIFE;
      }
    }

    // The farmer slowly closes in when the turkey dawdles, and eases off
    // when the turkey runs clean. At gap 0 he grabs the bird.
    this.gap = Math.min(100, this.gap + FARMER.regenPerSec * dt);
    if (this.gap <= FARMER.alarmBelow && !this.alarmPlayed) {
      this.alarmPlayed = true;
      events |= EVENT_KNIFE; // reuse the whistle channel for the alarm sting
    }
    if (this.gap < FARMER.alarmBelow + 12) this.alarmPlayed = false;
    if (this.gap <= 0 || this.lives <= 0) {
      this.over = true;
      this.cause = this.lives <= 0 ? 'caught' : 'caught';
      return events | EVENT_CAUGHT;
    }

    // Escape!
    if (this.distance >= ESCAPE_DISTANCE) {
      this.escaped = true;
      this.burst(TURKEY_X + 30, turkey.y, '#ffd94a', 26);
      return events | EVENT_ESCAPED;
    }
    return events;
  }
}
