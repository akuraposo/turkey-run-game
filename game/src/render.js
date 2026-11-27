// Gobble Run — everything drawn behind and around the action: the autumn
// sky, parallax farm, the HUD (score, distance, feathers, stage, dash) and
// the title, pause and end screens. All art is canvas-drawn, one style.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES } from './config.js';

export function drawBackground(ctx, stage, camX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(0.55, stage.skyMid);
  sky.addColorStop(1, stage.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low autumn sun.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1020, 130, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.35)';
  ctx.beginPath();
  ctx.arc(1020, 130, 84, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,250,240,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 430 - camX * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills and the barn silhouette.
  ctx.fillStyle = 'rgba(90,60,40,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, 470 + Math.sin((x + camX * 0.25) * 0.008) * 26);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();

  const barnX = 940 - ((camX * 0.3) % 1600);
  ctx.fillStyle = 'rgba(122,59,59,0.85)';
  ctx.fillRect(barnX, 380, 150, 120);
  ctx.beginPath();
  ctx.moveTo(barnX - 12, 382);
  ctx.lineTo(barnX + 75, 330);
  ctx.lineTo(barnX + 162, 382);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7ede2';
  ctx.beginPath();
  ctx.moveTo(barnX + 55, 500);
  ctx.lineTo(barnX + 75, 470);
  ctx.lineTo(barnX + 95, 500);
  ctx.closePath();
  ctx.fill();

  // Near trees, scrolling faster.
  for (let i = 0; i < 5; i++) {
    const tx = ((i * 360 - camX * 0.55) % 1500 + 1500) % 1500 - 100;
    drawTree(ctx, tx, 520, 0.9 + (i % 3) * 0.2);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 22; i++) {
    const gx = ((i * 97 - camX) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(gx, GROUND_Y + 34 + (i % 4) * 18, 46, 5);
  }

  // Fence posts scrolling with the world.
  ctx.fillStyle = '#7a4a21';
  const firstPost = -((camX % 180) + 180) % 180;
  for (let x = firstPost; x < VIEW_W; x += 180) {
    ctx.fillRect(x, GROUND_Y - 42, 8, 42);
    ctx.fillRect(x - 4, GROUND_Y - 46, 16, 6);
  }

  // Falling autumn leaves.
  ctx.fillStyle = 'rgba(181,84,45,0.8)';
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 197 - camX * 0.8 + time * 30) % 1400 + 1400) % 1400 - 60;
    const ly = (i * 83 + time * 46) % 560;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time + i);
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
}

function drawTree(ctx, x, baseY, s) {
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(x - 5 * s, baseY - 70 * s, 10 * s, 70 * s);
  ctx.fillStyle = '#b5542d';
  ctx.beginPath();
  ctx.arc(x, baseY - 84 * s, 34 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d35400';
  ctx.beginPath();
  ctx.arc(x - 20 * s, baseY - 66 * s, 20 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, baseY - 66 * s, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFinishGate(ctx, world, camX) {
  const gx = world.lengthPx - camX;
  if (gx < -200 || gx > 1500) return;
  ctx.save();
  ctx.translate(gx, GROUND_Y);
  ctx.fillStyle = '#7da05c';
  ctx.fillRect(-8, -260, 16, 260);
  ctx.fillRect(120, -260, 16, 260);
  ctx.fillStyle = '#f7ede2';
  ctx.fillRect(-8, -260, 144, 58);
  ctx.strokeStyle = '#7da05c';
  ctx.lineWidth = 4;
  ctx.strokeRect(-8, -260, 144, 58);
  ctx.fillStyle = '#2c4a1e';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 64, -238);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('★ PARDON GATE ★', 64, -218);
  // Checkered pennants.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#1d1a16' : '#fff';
    ctx.fillRect(-8 + i * 16, -202, 16, 12);
  }
  ctx.restore();
}

export function drawHUD(ctx, hud) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(29,26,22,0.55)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${hud.score}`, 24, 42);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`DISTANCE ${hud.distanceM} m`, 300, 40);
  ctx.fillText(hud.stageName, 560, 40);
  // Feathers = lives.
  for (let i = 0; i < hud.livesMax; i++) {
    const fx = 980 + i * 40;
    ctx.fillStyle = i < hud.lives ? '#f4c542' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.ellipse(fx, 32, 12, 18, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < hud.lives ? '#c0392b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(fx + 8, 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dash meter.
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(1120, 22, 120, 12);
  ctx.fillStyle = hud.dashReady ? '#7da05c' : '#f4c542';
  ctx.fillRect(1120, 22, 120 * hud.dashFill, 12);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('DASH [Shift]', 1120, 52);

  // Stage progress: how far to the Pardon Gate.
  ctx.fillStyle = 'rgba(29,26,22,0.55)';
  ctx.fillRect(0, VIEW_H - 26, VIEW_W, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(24, VIEW_H - 18, VIEW_W - 48, 10);
  ctx.fillStyle = '#7da05c';
  ctx.fillRect(24, VIEW_H - 18, (VIEW_W - 48) * Math.min(1, hud.progress || 0), 10);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`STAGE ${hud.stageNo || 1}/3 — TO THE PARDON GATE →`, 24, VIEW_H - 30);
  ctx.textAlign = 'right';
  ctx.fillText('🦃', VIEW_W - 30, VIEW_H - 30);
  ctx.textAlign = 'left';

  // Farmer proximity warning.
  if (hud.farmerClose) {
    const pulse = 0.6 + Math.sin(hud.time * 8) * 0.4;
    ctx.fillStyle = `rgba(192,57,43,${pulse})`;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', VIEW_W / 2, 108);
  }
  if (hud.hidden) {
    ctx.fillStyle = 'rgba(125,160,92,0.95)';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN IN THE HAY — hold still…', VIEW_W / 2, 108);
  }
  if (hud.banner) {
    ctx.fillStyle = 'rgba(29,26,22,0.6)';
    ctx.fillRect(0, 250, VIEW_W, 110);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(hud.banner, VIEW_W / 2, 300);
    ctx.fillStyle = '#fff';
    ctx.font = '22px Georgia, serif';
    ctx.fillText(hud.bannerSub || '', VIEW_W / 2, 336);
  }
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(29,26,22,0.82)';
  ctx.fillRect(290, 130, 700, 460);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(290, 130, 700, 460);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(title, VIEW_W / 2, 205);
  ctx.fillStyle = '#fff';
  ctx.font = '24px Georgia, serif';
  let y = 258;
  for (const line of lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 36;
  }
  ctx.restore();
}

export function drawTitle(ctx, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(29,26,22,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('GOBBLE RUN', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('🦃 The Great Turkey Escape 🦃', VIEW_W / 2, 240);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 282);
  ctx.fillText('Outrun him through the farmyard, the barn and the kitchen —', VIEW_W / 2, 316);
  ctx.fillText('and reach the Pardon Gate a free bird.', VIEW_W / 2, 348);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#f4c542';
  ctx.fillText('SPACE / ↑  jump (twice for a double jump)      ↓  slide & hide in hay', VIEW_W / 2, 420);
  ctx.fillText('SHIFT  dash      P  pause      M  sound', VIEW_W / 2, 452);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Georgia, serif';
  const blink = Math.sin(Date.now() / 300) > -0.2;
  if (blink) ctx.fillText('— PRESS SPACE OR CLICK TO RUN —', VIEW_W / 2, 520);
  if (best > 0) {
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`Best score so far: ${best}`, VIEW_W / 2, 566);
  }
  ctx.restore();
}

export function drawPaused(ctx) {
  panel(ctx, 'PAUSED', ['Take a breath, bird. The farmer waits for no turkey.', '', 'SPACE — keep running      M — sound on/off'], '#f4c542');
}

export function drawCaught(ctx, score, distanceM, stageName, lastHit) {
  const blame =
    lastHit === 'knife'
      ? 'The carving knife got you.'
      : lastHit === 'oven'
        ? 'The oven got you.'
        : lastHit === 'branch'
          ? 'A low branch clipped you.'
          : lastHit === 'fence'
            ? 'A fence tripped you up.'
            : lastHit === 'pumpkin'
              ? 'A pumpkin tripped you up.'
              : 'The farmer ran you down.';
  panel(
    ctx,
    'CAUGHT!',
    [
      'The farmer got you at the ' + stageName.toLowerCase() + '.',
      blame + ' Thanksgiving dinner is back on the menu…',
      '',
      `Score: ${score}      Distance: ${distanceM} m`,
      '',
      'Press SPACE or click to try again',
    ],
    '#c0392b',
  );
}

export function drawEscaped(ctx, score, distanceM, corn) {
  panel(
    ctx,
    'ESCAPED! 🎉',
    [
      'You slipped the oven, dodged the knife and beat the farmer',
      'to the Pardon Gate. A free bird!',
      '',
      `Score: ${score}      Distance: ${distanceM} m      Corn: ${corn}`,
      '',
      'Press SPACE or click to run again',
    ],
    '#7da05c',
  );
}
