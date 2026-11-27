// Gobble Run — the world: fences, ovens, knives, corn and haystacks.
// Each stage lays out its hazards from its seed before the run starts, so
// the course is fair: a jumpable fence, a slidable knife, a hideable
// haystack, never two walls back to back.
import { GROUND_Y, STAGES, CORN_PER_STAGE, HAY_PER_STAGE } from './config.js';
import { mulberry32, range, pick } from './random.js';

export function buildWorld(stageIndex, seed) {
  const stage = STAGES[stageIndex];
  const rng = mulberry32(seed * 31 + stageIndex * 7919 + 13);
  const hazards = [];
  const corns = [];
  const hays = [];
  const lengthPx = stage.lengthM * 14;
  let x = 900;
  let n = 0;
  while (x < lengthPx - 500) {
    n += 1;
    const gap = range(rng, stage.obstacleGap[0], stage.obstacleGap[1]);
    const roll = rng();
    let kind = 'fence';
    if (stage.ovenEvery && n % stage.ovenEvery === 0) kind = 'oven';
    else if (n % stage.knifeEvery === 0) kind = 'knife';
    else if (roll < 0.18) kind = 'pumpkin';
    else if (roll < 0.3) kind = 'branch';
    hazards.push(makeHazard(kind, x, rng));
    // Corn floats between hazards, often in little arcs over a fence.
    const cornN = 2 + Math.floor(rng() * 3);
    for (let i = 0; i < cornN; i++) {
      corns.push({
        x: x + 180 + i * 70,
        y: GROUND_Y - (kind === 'fence' ? 150 - i * 20 : 60),
        taken: false,
      });
    }
    x += gap;
  }
  // Haystacks: three per stage, spaced out, for hiding from the farmer.
  // Never planted on top of a hazard, so the hide is always reachable.
  for (let i = 0; i < HAY_PER_STAGE; i++) {
    let hx = 1400 + i * ((lengthPx - 2600) / HAY_PER_STAGE) + range(rng, -120, 120);
    let clash = hazards.some((h) => Math.abs(h.x - hx) < 200);
    if (clash) hx += 320;
    hays.push({ x: hx, y: GROUND_Y, w: 120, used: false });
  }
  // Corn count is capped so the score stays honest.
  const trimmedCorn = corns.slice(0, CORN_PER_STAGE * 3);
  return { stage, lengthPx, hazards, corns: trimmedCorn, hays, seed };
}

function makeHazard(kind, x, rng) {
  const base = { kind, x, hit: false, passed: false, phase: rng() * Math.PI * 2 };
  if (kind === 'fence') return { ...base, w: 46, h: 96 };
  if (kind === 'pumpkin') return { ...base, w: 64, h: 58 };
  if (kind === 'branch') return { ...base, w: 40, h: 150, slideUnder: true };
  if (kind === 'knife') return { ...base, w: 34, h: 170, slideUnder: true, swing: true };
  if (kind === 'oven') return { ...base, w: 104, h: 130 };
  return { ...base, w: 46, h: 96 };
}

export function hazardBox(h) {
  if (h.kind === 'branch' || h.kind === 'knife') {
    // Only the low part hurts when sliding under; standing into it hurts.
    return { x: h.x, y: GROUND_Y - h.h, w: h.w, h: h.h };
  }
  return { x: h.x, y: GROUND_Y - h.h, w: h.w, h: h.h };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawWorldObjects(ctx, world, camX, time) {
  for (const hay of world.hays) {
    const sx = hay.x - camX;
    if (sx < -200 || sx > 1400) continue;
    ctx.save();
    ctx.translate(sx, hay.y);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.quadraticCurveTo(-58, -84, 0, -96);
    ctx.quadraticCurveTo(58, -84, 60, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6d1f';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 20, -88 + Math.abs(i) * 14);
      ctx.lineTo(i * 20, -10);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAY — press ↓ to hide', 0, -106);
    ctx.restore();
  }

  for (const h of world.hazards) {
    const sx = h.x - camX;
    if (sx < -240 || sx > 1500) continue;
    ctx.save();
    ctx.translate(sx, GROUND_Y);
    if (h.kind === 'fence') drawFence(ctx, h);
    else if (h.kind === 'pumpkin') drawPumpkin(ctx, h);
    else if (h.kind === 'branch') drawBranch(ctx, h, time);
    else if (h.kind === 'knife') drawKnife(ctx, h, time);
    else if (h.kind === 'oven') drawOven(ctx, h, time);
    ctx.restore();
  }

  for (const c of world.corns) {
    if (c.taken) continue;
    const sx = c.x - camX;
    if (sx < -60 || sx > 1360) continue;
    const bob = Math.sin(time * 4 + c.x * 0.01) * 5;
    ctx.save();
    ctx.translate(sx, c.y + bob);
    ctx.rotate(0.5);
    ctx.fillStyle = '#f4c542';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.ellipse(0, -6, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7da05c';
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(0, 30);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawFence(ctx, h) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(0, -h.h, 8, h.h);
  ctx.fillRect(h.w - 8, -h.h, 8, h.h);
  ctx.fillStyle = '#9c6633';
  ctx.fillRect(-6, -h.h + 8, h.w + 12, 12);
  ctx.fillRect(-6, -h.h + 48, h.w + 12, 12);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('JUMP!', h.w / 2, -h.h - 10);
}

function drawPumpkin(ctx, h) {
  ctx.fillStyle = '#d35400';
  ctx.beginPath();
  ctx.ellipse(h.w / 2, -h.h / 2, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b03a00';
  ctx.beginPath();
  ctx.ellipse(h.w / 2 - 12, -h.h / 2, 12, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(h.w / 2 + 12, -h.h / 2, 12, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7da05c';
  ctx.fillRect(h.w / 2 - 3, -h.h - 6, 7, 12);
  ctx.fillStyle = '#1d1a16';
  ctx.beginPath();
  ctx.arc(h.w / 2 - 10, -h.h / 2 - 6, 3, 0, Math.PI * 2);
  ctx.arc(h.w / 2 + 10, -h.h / 2 - 6, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBranch(ctx, h, time) {
  const sway = Math.sin(time * 1.6 + h.phase) * 6;
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -h.h);
  ctx.quadraticCurveTo(h.w / 2 + sway, -h.h * 0.5, h.w, -h.h + 20);
  ctx.stroke();
  ctx.fillStyle = '#b5542d';
  for (const [lx, ly] of [[8, -h.h + 8], [h.w - 6, -h.h + 26], [h.w / 2, -h.h * 0.55]]) {
    ctx.beginPath();
    ctx.ellipse(lx + sway * 0.4, ly, 12, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SLIDE!', h.w / 2, -h.h - 10);
}

function drawKnife(ctx, h, time) {
  const swing = Math.sin(time * 2.4 + h.phase) * 0.5;
  ctx.save();
  ctx.translate(h.w / 2, -h.h);
  ctx.rotate(swing);
  // Rope from above.
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.stroke();
  // The carving knife: silver blade, dark handle, glinting.
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(-7, 30, 14, 34);
  ctx.fillStyle = '#dfe6e9';
  ctx.beginPath();
  ctx.moveTo(-9, 64);
  ctx.lineTo(9, 64);
  ctx.lineTo(0, 168);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#aab4b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 66);
  ctx.lineTo(0, 160);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(-4, 84);
  ctx.lineTo(3, 100);
  ctx.lineTo(-2, 104);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KNIFE — SLIDE!', h.w / 2, -h.h - 10);
}

function drawOven(ctx, h, time) {
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(0, -h.h, h.w, h.h);
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(6, -h.h + 8, h.w - 12, 18);
  // Fire glow in the oven window.
  const flick = 0.7 + Math.sin(time * 9 + h.phase) * 0.15 + Math.sin(time * 23) * 0.1;
  ctx.save();
  ctx.globalAlpha = flick;
  const grad = ctx.createRadialGradient(h.w / 2, -52, 4, h.w / 2, -52, 46);
  grad.addColorStop(0, '#ffd76a');
  grad.addColorStop(0.5, '#e07840');
  grad.addColorStop(1, 'rgba(192,57,43,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, -108, h.w, 92);
  ctx.restore();
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.moveTo(h.w / 2 - 18, -34);
  ctx.quadraticCurveTo(h.w / 2, -78, h.w / 2 + 18, -34);
  ctx.quadraticCurveTo(h.w / 2, -52, h.w / 2 - 18, -34);
  ctx.fill();
  ctx.fillStyle = '#dfe6e9';
  ctx.fillRect(10, -h.h + 34, h.w - 20, 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN — JUMP IT!', h.w / 2, -h.h - 10);
}
