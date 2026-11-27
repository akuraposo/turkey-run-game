// Gobble Run — the turkey: physics, sliding, dashing and its drawing.
// The bird is drawn entirely with canvas paths (no image assets): a brown
// body, a fanned tail, a red wattle and legs that run, so the art is ours.
import { GROUND_Y, PLAYER } from './config.js';

export function createTurkey() {
  return {
    y: GROUND_Y,
    vy: 0,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    dashing: false,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    hidden: false,
    hideTimer: 0,
    runPhase: 0,
    squash: 0,
  };
}

export function updateTurkey(t, input, dt, speed, audio) {
  t.runPhase += dt * (speed / 28);
  if (t.invuln > 0) t.invuln -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.hideTimer > 0) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hidden = false;
  }
  if (t.squash > 0) t.squash -= dt * 3;

  // Dash: a short burst of speed with a cooldown.
  if (input.consumeDash() && t.dashCooldown <= 0 && !t.hidden) {
    t.dashing = true;
    t.dashTimer = PLAYER.dashTime;
    t.dashCooldown = PLAYER.dashCooldown;
    audio.dash();
  }
  if (t.dashing) {
    t.dashTimer -= dt;
    if (t.dashTimer <= 0) t.dashing = false;
  }

  // Jump / double jump.
  if (input.consumeJump() && !t.hidden) {
    if (t.y >= GROUND_Y - 1 && t.jumps === 0) {
      t.vy = -PLAYER.jumpV;
      t.jumps = 1;
      t.squash = 0.35;
      audio.jump();
    } else if (t.jumps === 1) {
      t.vy = -PLAYER.doubleJumpV;
      t.jumps = 2;
      audio.doubleJump();
    }
  }

  // Slide: low profile under swinging knives and low branches. Sliding
  // lasts exactly while the key is held and the bird is on the ground —
  // no timer flicker, so a held slide never drops for a frame mid-knife.
  const wantSlide = input.slideHeld && t.y >= GROUND_Y - 1;
  t.sliding = wantSlide;
  if (t.sliding) t.slideTimer = PLAYER.slideTime;

  t.vy += PLAYER.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.jumps = 0;
  }
}

export function turkeyBox(t) {
  const h = t.sliding ? 44 : PLAYER.h;
  return { x: PLAYER.x - 34, y: t.y - h, w: 76, h };
}

export function drawTurkey(ctx, t, time) {
  const x = PLAYER.x;
  const groundY = t.y;
  const blink = t.invuln > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  if (t.hidden) ctx.globalAlpha = 0.25;
  const squashY = 1 - t.squash * 0.12;
  const squashX = 1 + t.squash * 0.12;
  ctx.translate(x, groundY);
  ctx.scale(squashX, squashY);
  if (t.sliding) ctx.scale(1.25, 0.62);

  const legSwing = Math.sin(t.runPhase) * 10;
  const airborne = groundY < GROUND_Y - 4;

  // Dust puffs kicked up by running feet.
  if (!airborne && !t.sliding) {
    ctx.fillStyle = 'rgba(214,178,132,0.7)';
    for (let i = 0; i < 3; i++) {
      const px = -14 - ((t.runPhase * 40 + i * 23) % 46);
      const py = -2 - ((i * 7) % 10);
      ctx.beginPath();
      ctx.arc(px, py, 3 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Legs.
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + (airborne ? 6 : legSwing), 0);
  ctx.moveTo(10, -14);
  ctx.lineTo(10 + (airborne ? -4 : -legSwing), 0);
  ctx.stroke();

  // Tail fan.
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-30, -34);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -20, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a06835';
    ctx.beginPath();
    ctx.ellipse(0, -34, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06835';
  ctx.beginPath();
  ctx.ellipse(-4, -28, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  const wingFlap = airborne ? -0.5 + Math.sin(time * 18) * 0.3 : Math.sin(t.runPhase) * 0.08;
  ctx.save();
  ctx.translate(-6, -38);
  ctx.rotate(wingFlap);
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#a06835';
  ctx.beginPath();
  ctx.ellipse(26, -56, 10, 16, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c07a';
  ctx.beginPath();
  ctx.arc(32, -72, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.moveTo(42, -74);
  ctx.lineTo(56, -70);
  ctx.lineTo(42, -66);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(40, -62, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye — wide when the farmer is near, calm otherwise.
  ctx.fillStyle = '#1d1a16';
  ctx.beginPath();
  ctx.arc(35, -75, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(36, -76, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
