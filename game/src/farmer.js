// Gobble Run — the farmer: the chaser who never gives up.
// He trails behind the turkey by a gap in pixels. Hitting things and
// slowing down lets him creep closer; running clean and dashing pulls away.
// When the gap closes, the chase is over. Near a haystack he stops to
// search, which is the turkey's chance to hide.
import { GROUND_Y, FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    searching: false,
    searchTimer: 0,
    runPhase: 0,
    caughtFlash: 0,
  };
}

export function updateFarmer(f, dt, turkeyHidden, speed) {
  f.runPhase += dt * (speed / 24);
  if (f.searching) {
    f.searchTimer -= dt;
    if (f.searchTimer <= 0) f.searching = false;
    return;
  }
  // He creeps forward slowly; clean running pulls the gap back open.
  f.gap -= FARMER.creepPerSecond * dt;
  f.gap += FARMER.recoverPerSecond * dt;
  if (turkeyHidden) f.gap += 30 * dt;
  if (f.gap < 0) f.gap = 0;
  if (f.gap > FARMER.maxGap) f.gap = FARMER.maxGap;
}

export function farmerCaught(f) {
  return f.gap <= FARMER.catchGap;
}

export function farmerHit(f) {
  f.gap -= FARMER.creepPerHit;
  if (f.gap < 0) f.gap = 0;
}

export function farmerStartSearch(f, seconds) {
  f.searching = true;
  f.searchTimer = seconds;
}

export function drawFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap - 60;
  if (x < -160) return;
  const legSwing = Math.sin(f.runPhase) * 12;
  const closingIn = f.gap < 110;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  // When he is close he leans forward, reaching for the bird.
  if (closingIn) ctx.rotate(0.1);

  // Legs — overalls and boots.
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -46);
  ctx.lineTo(-10 + legSwing, 0);
  ctx.moveTo(10, -46);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();

  // Body: plaid shirt and denim overalls.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-22, -92, 44, 50);
  ctx.fillStyle = '#2c4a6b';
  ctx.fillRect(-20, -70, 40, 30);
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(-20, -92, 6, 26);
  ctx.fillRect(14, -92, 6, 26);

  // Arm reaching forward, pitchfork in hand.
  const reach = 14 + Math.sin(f.runPhase) * 4;
  ctx.strokeStyle = '#e8c07a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -84);
  ctx.lineTo(16 + reach, -64);
  ctx.stroke();
  ctx.strokeStyle = '#7a6a55';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16 + reach, -96);
  ctx.lineTo(16 + reach, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10 + reach, -96);
  ctx.lineTo(22 + reach, -96);
  ctx.stroke();

  // Head, beard and straw hat.
  ctx.fillStyle = '#e8c07a';
  ctx.beginPath();
  ctx.arc(0, -104, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath();
  ctx.arc(0, -96, 12, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e8c07a';
  ctx.fillRect(-15, -108, 30, 5);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.ellipse(0, -116, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -132, 26, 18);
  ctx.fillStyle = '#7a3b3b';
  ctx.fillRect(-13, -120, 26, 4);
  // Angry eyes.
  ctx.fillStyle = '#1d1a16';
  ctx.beginPath();
  ctx.arc(6, -106, 2.4, 0, Math.PI * 2);
  ctx.arc(13, -106, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (f.searching) {
    ctx.save();
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#1d1a16';
    ctx.lineWidth = 5;
    ctx.strokeText('?', x + 6, GROUND_Y - 168 + Math.sin(time * 5) * 4);
    ctx.fillText('?', x + 6, GROUND_Y - 168 + Math.sin(time * 5) * 4);
    ctx.restore();
  }
}
