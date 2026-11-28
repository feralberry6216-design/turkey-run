// Every pixel of Turkey Run is drawn here with canvas paths: the turkey, the
// farmer, the oven, the carving knife, the farmyard, the barn and the kitchen.
// No image files, no fonts from the network.

import { VIEW, GROUND_Y, TURKEY_X, TURKEY, ESCAPE_DISTANCE, FARMER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export const RESTART_BUTTON = { x: 380, y: 398, w: 200, h: 56 };
export const START_BUTTON = { x: 380, y: 400, w: 200, h: 56 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// ---- scenery ---------------------------------------------------------------

function drawSky(ctx, world) {
  const stage = world.stage;
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);
  // Low autumn sun.
  ellipse(ctx, 830, 84, 42, 42, '#fff3b0');
  ellipse(ctx, 830, 84, 30, 30, '#ffe066');
  // Drifting clouds.
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 263 + world.scrollX * 0.08) % 1100) - 70;
    const cy = 52 + i * 34;
    ctx.fillStyle = 'rgba(255,250,235,0.85)';
    ellipse(ctx, cx, cy, 44, 16, 'rgba(255,250,235,0.85)');
    ellipse(ctx, cx + 30, cy + 6, 34, 13, 'rgba(255,250,235,0.85)');
    ellipse(ctx, cx - 32, cy + 7, 28, 11, 'rgba(255,250,235,0.85)');
  }
}

function drawHills(ctx, world) {
  const stage = world.stage;
  ctx.fillStyle = stage.hill;
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 - world.scrollX * 0.25) % 1290) - 165;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 6, 330, 74, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // Stage scenery: fence posts in the farmyard, barn wall in the barn,
  // kitchen tiles and a window in the kitchen.
  if (world.stageIndex === 0) {
    ctx.fillStyle = '#7d4e20';
    for (let x = -((world.scrollX * 0.5) % 90); x < VIEW.width + 90; x += 90) {
      ctx.fillRect(x, GROUND_Y - 52, 10, 52);
    }
    ctx.fillRect(0, GROUND_Y - 46, VIEW.width, 7);
    ctx.fillRect(0, GROUND_Y - 26, VIEW.width, 7);
  } else if (world.stageIndex === 1) {
    ctx.fillStyle = '#8a2f22';
    ctx.fillRect(0, 150, VIEW.width, GROUND_Y - 150);
    ctx.fillStyle = '#6e2318';
    for (let x = -((world.scrollX * 0.5) % 120); x < VIEW.width; x += 120) ctx.fillRect(x, 150, 6, GROUND_Y - 150);
    ctx.fillStyle = '#f7d774';
    ctx.fillRect(90, 210, 110, 110);
    ctx.strokeStyle = '#6e2318';
    ctx.lineWidth = 6;
    ctx.strokeRect(90, 210, 110, 110);
    ctx.beginPath();
    ctx.moveTo(145, 210); ctx.lineTo(145, 320);
    ctx.moveTo(90, 265); ctx.lineTo(200, 265);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(0, 120, VIEW.width, GROUND_Y - 120);
    ctx.strokeStyle = '#cbb896';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, GROUND_Y); ctx.stroke();
    }
    for (let y = 120; y < GROUND_Y; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
    }
    // A kitchen window with the farm outside.
    ctx.fillStyle = '#7ec8e3';
    rr(ctx, 690, 160, 190, 130, 10); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(690, 160, 190, 14);
    ellipse(ctx, 730, 250, 46, 26, '#7a9b3a');
    ellipse(ctx, 840, 256, 52, 22, '#7a9b3a');
  }
}

function drawGround(ctx, world) {
  const stage = world.stage;
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 8);
  // Scrub and pebbles scrolling past.
  ctx.fillStyle = stage.groundDark;
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 173 - world.scrollX) % 1050) - 45;
    const y = GROUND_Y + 26 + ((i * 37) % 36);
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- the turkey ------------------------------------------------------------

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const x = TURKEY_X;
  const y = t.y;
  const h = t.ducking ? 38 : 62;
  const legSwing = t.onGround ? Math.sin(t.runPhase * 6) * 10 : 6;
  const blink = world.invincible > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.45;

  // Tail feathers, fanned.
  const fan = [-0.9, -0.45, 0, 0.45, 0.9];
  const featherColours = ['#b5651d', '#8a4b12', '#d98e32', '#a05a16', '#c97b24'];
  for (let i = 0; i < fan.length; i += 1) {
    ctx.save();
    ctx.translate(x + 8, y + h - 26);
    ctx.rotate(fan[i]);
    ctx.fillStyle = featherColours[i];
    ctx.beginPath();
    ctx.ellipse(-16, -26, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.ellipse(-16, -42, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs: planted on the ground while running, tucked under the body in the air.
  const feetY = t.onGround ? GROUND_Y + 2 : y + h + 4;
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + h - 8); ctx.lineTo(x + 26 + legSwing, feetY);
  ctx.moveTo(x + 40, y + h - 8); ctx.lineTo(x + 40 - legSwing, feetY);
  ctx.stroke();
  // Body.
  ellipse(ctx, x + 32, y + h - 22, 30, 24, '#8a5a2b');
  ellipse(ctx, x + 32, y + h - 26, 24, 18, '#a06a35');
  // Wing.
  ctx.save();
  ctx.translate(x + 30, y + h - 24);
  ctx.rotate(t.onGround ? Math.sin(t.runPhase * 6) * 0.25 : -0.5);
  ellipse(ctx, 0, 0, 18, 11, '#6e4519');
  ctx.restore();
  // Head and neck.
  ellipse(ctx, x + 56, y + 16, 9, 18, '#a06a35');
  ellipse(ctx, x + 58, y + 2, 13, 12, '#e8e0d0');
  // Beak, wattle and eye.
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(x + 68, y - 2); ctx.lineTo(x + 80, y + 3); ctx.lineTo(x + 68, y + 8);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, x + 66, y + 12, 4, 7, '#c0392b');
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(x + 61, y - 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

// ---- the farmer ------------------------------------------------------------

function drawFarmer(ctx, world) {
  const fx = world.farmerX();
  if (fx < -110 || fx > VIEW.width) return;
  const bob = Math.sin(world.time * 11) * 4;
  const y = GROUND_Y - 92 + (world.over ? 0 : bob);
  const legSwing = Math.sin(world.time * 11) * 12;
  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx + 26, y + 58); ctx.lineTo(fx + 26 + legSwing, GROUND_Y + 2);
  ctx.moveTo(fx + 42, y + 58); ctx.lineTo(fx + 42 - legSwing, GROUND_Y + 2);
  ctx.stroke();
  // Body: plaid shirt and overalls.
  rr(ctx, fx + 10, y + 22, 46, 40, 10); ctx.fillStyle = '#b03a2e'; ctx.fill();
  ctx.strokeStyle = '#7c2318';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx + 10, y + 38); ctx.lineTo(fx + 56, y + 38);
  ctx.moveTo(fx + 28, y + 22); ctx.lineTo(fx + 28, y + 62);
  ctx.stroke();
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(fx + 14, y + 44, 38, 20);
  // Head, beard and straw hat.
  ellipse(ctx, fx + 34, y + 12, 14, 13, '#f0c8a0');
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.ellipse(fx + 34, y + 20, 12, 8, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(fx + 34, y + 2, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(fx + 22, y - 12, 24, 12);
  // Pitchfork, raised and ready.
  ctx.strokeStyle = '#7d4e20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fx + 56, y + 30); ctx.lineTo(fx + 74, y - 22);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(fx + 74 + dx, y - 22); ctx.lineTo(fx + 76 + dx, y - 38);
    ctx.stroke();
  }
  // Shout bubble when he is closing in.
  if (world.gap <= FARMER.alarmBelow + 8) {
    ctx.fillStyle = '#fff8e0';
    rr(ctx, fx + 40, y - 62, 118, 34, 10); ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2;
    rr(ctx, fx + 40, y - 62, 118, 34, 10); ctx.stroke();
    text(ctx, 'COME BACK HERE!', fx + 99, y - 39, 15, '#8a2f22', 'center');
  }
}

// ---- obstacles, pickups, particles -----------------------------------------

function drawHay(ctx, ob) {
  ctx.fillStyle = '#d9a441';
  rr(ctx, ob.x, ob.y, ob.w, ob.h, 12); ctx.fill();
  ctx.strokeStyle = '#b07f22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ob.x + ob.w / 2, ob.y + ob.h / 2, 14, 0.4, 5.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ob.x + ob.w / 2, ob.y + ob.h / 2, 7, 1.2, 5.8);
  ctx.stroke();
}

function drawFence(ctx, ob) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(ob.x, ob.y, 8, ob.h);
  ctx.fillRect(ob.x + ob.w - 8, ob.y, 8, ob.h);
  ctx.fillRect(ob.x, ob.y + 8, ob.w, 9);
  ctx.fillRect(ob.x, ob.y + 30, ob.w, 9);
  ctx.fillStyle = '#6e4519';
  ctx.beginPath();
  ctx.moveTo(ob.x, ob.y); ctx.lineTo(ob.x + 4, ob.y - 8); ctx.lineTo(ob.x + 8, ob.y);
  ctx.moveTo(ob.x + ob.w - 8, ob.y); ctx.lineTo(ob.x + ob.w - 4, ob.y - 8); ctx.lineTo(ob.x + ob.w, ob.y);
  ctx.fill();
}

function drawOven(ctx, ob) {
  // A big farmhouse oven, door glowing, chimney puffing.
  ctx.fillStyle = '#5c1f16';
  rr(ctx, ob.x, ob.y, ob.w, ob.h, 8); ctx.fill();
  ctx.fillStyle = '#7c2f22';
  rr(ctx, ob.x + 6, ob.y + 6, ob.w - 12, 22, 6); ctx.fill();
  ctx.fillStyle = '#ffd94a';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(ob.x + 24 + i * 22, ob.y + 17, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Glowing oven window: the danger inside.
  ctx.fillStyle = '#ff7b2f';
  rr(ctx, ob.x + 16, ob.y + 36, ob.w - 32, 34, 8); ctx.fill();
  ctx.fillStyle = '#ffb347';
  rr(ctx, ob.x + 22, ob.y + 42, ob.w - 44, 22, 6); ctx.fill();
  ctx.fillStyle = '#5c1f16';
  ctx.fillRect(ob.x + ob.w / 2 - 4, ob.y + 36, 8, 34);
  // Chimney smoke.
  ctx.fillStyle = 'rgba(230,230,230,0.75)';
  ellipse(ctx, ob.x + ob.w - 18, ob.y - 14, 10, 8, 'rgba(230,230,230,0.75)');
  ellipse(ctx, ob.x + ob.w - 24, ob.y - 30, 13, 10, 'rgba(230,230,230,0.6)');
}

function drawPuddle(ctx, ob) {
  ctx.fillStyle = '#5aa9e6';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2, ob.y + 8, ob.w / 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(ob.x + ob.w / 2 - 14, ob.y + 6, 18, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawKnife(ctx, kn) {
  // Telegraph shadow on the ground first, then the falling blade.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(kn.x + kn.w / 2, GROUND_Y + 6, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(kn.x + kn.w / 2, kn.y + kn.h / 2);
  ctx.rotate(0.12);
  ctx.fillStyle = '#d7dee8';
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(11, -6); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.lineTo(-11, -6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 2); ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  rr(ctx, -7, 6, 14, 26, 5); ctx.fill();
  ctx.restore();
}

function drawPickup(ctx, pk, time) {
  const bobY = Math.sin(time * 4 + pk.bob) * 4;
  if (pk.kind === 'corn') {
    ctx.fillStyle = '#ffd94a';
    rr(ctx, pk.x, pk.y + bobY, pk.w, pk.h, 12); ctx.fill();
    ctx.fillStyle = '#f0b429';
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        ctx.beginPath(); ctx.arc(pk.x + 6 + c * 7, pk.y + bobY + 6 + r * 7, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#7a9b3a';
    ctx.beginPath();
    ctx.moveTo(pk.x + 13, pk.y + bobY + pk.h); ctx.lineTo(pk.x + 4, pk.y + bobY + pk.h + 10); ctx.lineTo(pk.x + 22, pk.y + bobY + pk.h + 10);
    ctx.closePath(); ctx.fill();
  } else if (pk.kind === 'pie') {
    ctx.fillStyle = '#c97b24';
    ctx.beginPath();
    ctx.moveTo(pk.x, pk.y + bobY + pk.h); ctx.lineTo(pk.x + pk.w, pk.y + bobY + pk.h); ctx.lineTo(pk.x + pk.w, pk.y + bobY + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4b12';
    rr(ctx, pk.x, pk.y + bobY + pk.h - 8, pk.w, 8, 4); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(pk.x + pk.w / 2, pk.y + bobY + 12, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // Golden feather: an extra life.
    ctx.save();
    ctx.translate(pk.x + pk.w / 2, pk.y + bobY + pk.h / 2);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- HUD and screens ---------------------------------------------------------

function drawHUD(ctx, world, muted) {
  // Top bar.
  ctx.fillStyle = 'rgba(43,29,18,0.72)';
  rr(ctx, 12, 10, VIEW.width - 24, 52, 12); ctx.fill();
  text(ctx, `SCORE ${Math.floor(world.score)}`, 28, 45, 24, '#ffe9a8');
  text(ctx, `${Math.floor(world.distance)} m / ${ESCAPE_DISTANCE} m`, 330, 45, 24, '#ffffff');
  // Lives as hearts.
  for (let i = 0; i < 4; i += 1) {
    const x = 560 + i * 30;
    ctx.fillStyle = i < world.lives ? '#ff5a5a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, 32, 8, 0, Math.PI * 2);
    ctx.arc(x + 13, 32, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 6, 36); ctx.lineTo(x + 19, 36); ctx.lineTo(x + 6.5, 50);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, world.stage.name, 692, 45, 18, '#ffd94a');
  text(ctx, muted ? 'MUTED (M)' : 'SOUND ON (M)', 946, 45, 16, '#e8d9b8', 'right');
  // Farmer gap bar.
  ctx.fillStyle = 'rgba(43,29,18,0.72)';
  rr(ctx, 12, 70, 260, 26, 10); ctx.fill();
  text(ctx, 'FARMER', 22, 89, 14, '#ffb3a0');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 92, 76, 150, 14, 7); ctx.fill();
  const gapW = Math.max(0, (world.gap / 100) * 150);
  ctx.fillStyle = world.gap <= FARMER.alarmBelow ? '#ff5a5a' : '#7ed957';
  rr(ctx, 92, 76, gapW, 14, 7); ctx.fill();
  if (world.gap <= FARMER.alarmBelow) text(ctx, 'HE IS CLOSE!', 250, 89, 14, '#ff8a7a');
  // Distance progress to freedom.
  ctx.fillStyle = 'rgba(43,29,18,0.72)';
  rr(ctx, 300, 70, 648, 26, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 312, 76, 600, 14, 7); ctx.fill();
  ctx.fillStyle = '#ffd94a';
  rr(ctx, 312, 76, Math.min(1, world.distance / ESCAPE_DISTANCE) * 600, 14, 7); ctx.fill();
  text(ctx, 'FREEDOM →', 920, 89, 14, '#ffe9a8', 'right');
}

function overlay(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(20,12,6,${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawTitle(ctx, world, best) {
  overlay(ctx, 0.45);
  text(ctx, 'TURKEY RUN', 480, 128, 84, '#ffd94a', 'center');
  text(ctx, 'THE GREAT ESCAPE', 480, 172, 34, '#ffffff', 'center');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 480, 216, 22, '#ffe9a8', 'center');
  text(ctx, 'Run 1,000 m from the farmyard, through the barn, out of the kitchen —', 480, 250, 19, '#ffffff', 'center');
  text(ctx, 'and do not end up in the oven.', 480, 276, 19, '#ffffff', 'center');
  text(ctx, 'Jump the hay, fences and ovens · Duck the carving knives · Grab the corn', 480, 320, 18, '#ffd94a', 'center');
  text(ctx, 'Dash (Shift) to pull away from the farmer · Stumble and he closes in', 480, 346, 18, '#ffd94a', 'center');
  ctx.fillStyle = '#ff8c42';
  rr(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 14); ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  rr(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 14); ctx.stroke();
  text(ctx, '▶  START RUN', 480, START_BUTTON.y + 37, 24, '#ffffff', 'center');
  text(ctx, 'Space / ↑ jump · ↓ duck · Shift dash · P pause', 480, 486, 17, '#e8d9b8', 'center');
  if (best > 0) text(ctx, `Best score: ${Math.floor(best)}`, 480, 514, 17, '#ffd94a', 'center');
}

function drawPause(ctx) {
  overlay(ctx, 0.55);
  text(ctx, 'PAUSED', 480, 250, 64, '#ffffff', 'center');
  text(ctx, 'Press P or click to keep running', 480, 300, 22, '#ffe9a8', 'center');
}

function drawEnd(ctx, world, escaped) {
  overlay(ctx, 0.6);
  if (escaped) {
    text(ctx, 'ESCAPED!', 480, 150, 84, '#7ed957', 'center');
    text(ctx, 'You outran the farmer, the oven and the knife.', 480, 200, 24, '#ffffff', 'center');
    text(ctx, 'This turkey is NOT Thanksgiving dinner.', 480, 234, 24, '#ffe9a8', 'center');
  } else {
    text(ctx, 'CAUGHT!', 480, 150, 84, '#ff5a5a', 'center');
    text(ctx, 'The farmer got you… and the oven was already hot.', 480, 200, 24, '#ffffff', 'center');
    text(ctx, 'So close to freedom. Run again, faster this time.', 480, 234, 24, '#ffe9a8', 'center');
  }
  text(ctx, `Score ${Math.floor(world.score)}   ·   Distance ${Math.floor(world.distance)} m`, 480, 300, 26, '#ffd94a', 'center');
  text(ctx, `Best stage: ${world.stage.name}`, 480, 338, 20, '#ffffff', 'center');
  ctx.fillStyle = '#ff8c42';
  rr(ctx, RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.w, RESTART_BUTTON.h, 14); ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  rr(ctx, RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.w, RESTART_BUTTON.h, 14); ctx.stroke();
  text(ctx, '↻  RUN AGAIN', 480, RESTART_BUTTON.y + 37, 24, '#ffffff', 'center');
  text(ctx, 'Press R or Space to restart', 480, 490, 17, '#e8d9b8', 'center');
}

// ---- the frame ---------------------------------------------------------------

export function drawFrame(ctx, world, screen, best, muted) {
  drawSky(ctx, world);
  drawHills(ctx, world);
  drawGround(ctx, world);
  for (const ob of world.obstacles) {
    if (ob.kind === 'hay') drawHay(ctx, ob);
    else if (ob.kind === 'fence') drawFence(ctx, ob);
    else if (ob.kind === 'oven') drawOven(ctx, ob);
    else drawPuddle(ctx, ob);
  }
  for (const kn of world.knives) drawKnife(ctx, kn);
  for (const pk of world.pickups) {
    if (!pk.taken) drawPickup(ctx, pk, world.time);
  }
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  drawParticles(ctx, world);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSE) drawHUD(ctx, world, muted);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world, best);
  if (screen === SCREEN_PAUSE) drawPause(ctx);
  if (screen === SCREEN_CAUGHT) drawEnd(ctx, world, false);
  if (screen === SCREEN_ESCAPED) drawEnd(ctx, world, true);
}
