// Gobble Run — the game itself: states, the run loop, scoring, hiding,
// the farmer chase, stage flow and the win/lose endings.
// States: title → playing ⇄ paused → caught | escaped → (restart) playing.
import {
  VIEW_W,
  VIEW_H,
  GROUND_Y,
  STAGES,
  PLAYER,
  FARMER,
  SCORE,
  LIVES,
} from './config.js';
import { createTurkey, updateTurkey, turkeyBox, drawTurkey } from './turkey.js';
import {
  createFarmer,
  updateFarmer,
  farmerCaught,
  farmerHit,
  farmerStartSearch,
} from './farmer.js';
import { drawFarmer } from './farmer.js';
import { buildWorld, hazardBox, boxesOverlap, drawWorldObjects } from './world.js';
import {
  drawBackground,
  drawFinishGate,
  drawHUD,
  drawTitle,
  drawPaused,
  drawCaught,
  drawEscaped,
} from './render.js';

export function createGame(input, audio) {
  return {
    input,
    audio,
    state: 'title',
    stageIndex: 0,
    world: null,
    turkey: createTurkey(),
    farmer: createFarmer(),
    camX: 0,
    distancePx: 0,
    distanceM: 0,
    score: 0,
    corn: 0,
    lives: LIVES,
    speed: STAGES[0].baseSpeed,
    time: 0,
    banner: '',
    bannerSub: '',
    bannerTimer: 0,
    tensionAt: -10,
    endAt: -10,
    lastHit: '',
    lastHitCtx: null,
    nearMissAt: 0,
    best: 0,
    seed: 1,
    shake: 0,
  };
}

export function startRun(game, seed) {
  game.seed = seed ?? Math.floor(Math.random() * 100000) + 1;
  // Fresh queues: no key pressed on an earlier screen leaks into the run.
  game.input.consumeStart();
  game.input.consumeJump();
  game.input.consumeDash();
  game.stageIndex = 0;
  game.world = buildWorld(0, game.seed);
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.camX = 0;
  game.distancePx = 0;
  game.distanceM = 0;
  game.score = 0;
  game.corn = 0;
  game.lives = LIVES;
  game.speed = STAGES[0].baseSpeed;
  game.state = 'playing';
  game.shake = 0;
  showBanner(game, STAGES[0].name, STAGES[0].sub, 2.6);
  game.audio.gobble();
}

function showBanner(game, text, sub, seconds) {
  game.banner = text;
  game.bannerSub = sub || '';
  game.bannerTimer = seconds;
}

function endRun(game, state) {
  game.state = state;
  game.endAt = game.time;
  // The key that killed the bird must not restart the run by itself:
  // swallow every queued press and make the end screen wait a beat.
  game.input.consumeStart();
  game.input.consumeJump();
  game.input.consumeDash();
  if (game.score > game.best) game.best = game.score;
  if (state === 'caught') game.audio.caught();
  else game.audio.escaped();
}

function nextStage(game) {
  game.stageIndex += 1;
  if (game.stageIndex >= STAGES.length) {
    game.score += SCORE.stageBonus;
    endRun(game, 'escaped');
    return;
  }
  const stage = STAGES[game.stageIndex];
  game.world = buildWorld(game.stageIndex, game.seed);
  game.distancePx = 0;
  game.camX = 0;
  game.speed = stage.baseSpeed;
  game.score += SCORE.stageBonus;
  showBanner(game, stage.name, stage.sub, 2.6);
  game.audio.stageClear();
}

function hitObstacle(game, kind) {
  const t = game.turkey;
  if (t.invuln > 0 || t.hidden) return;
  game.lives -= 1;
  game.lastHit = kind || 'the farm';
  // What the bird was doing when it got hit — shown on the caught screen.
  game.lastHitCtx = {
    y: Math.round(t.y),
    sliding: t.sliding,
    speed: Math.round(game.speed),
  };
  t.invuln = PLAYER.invulnTime;
  t.squash = 0.6;
  game.shake = 0.35;
  farmerHit(game.farmer);
  game.audio.thud();
  game.audio.gobble();
  if (game.lives <= 0) {
    endRun(game, 'caught');
  }
}

function tryHide(game) {
  const t = game.turkey;
  if (t.hidden || t.y < GROUND_Y - 1) return;
  const turkeyX = PLAYER.x + game.camX;
  for (const hay of game.world.hays) {
    if (!hay.used && Math.abs(turkeyX - hay.x) < 90) {
      hay.used = true;
      t.hidden = true;
      t.hideTimer = 2.2;
      game.score += SCORE.hideBonus;
      farmerStartSearch(game.farmer, 2.2);
      game.audio.hide();
      showBanner(game, 'HIDDEN!', 'The farmer searches the hay… and moves on', 1.6);
      return;
    }
  }
}

export function updateGame(game, dt) {
  game.time += dt;
  const input = game.input;

  if (input.consumeMute()) {
    const muted = game.audio.toggleMute();
    showBanner(game, muted ? 'SOUND OFF' : 'SOUND ON', '', 1.0);
  }

  if (game.state === 'title') {
    if (input.consumeStart()) {
      game.audio.unlock();
      startRun(game);
    }
    return;
  }
  if (game.state === 'paused') {
    if (input.consumePause() || input.consumeStart()) game.state = 'playing';
    return;
  }
  if (game.state === 'caught' || game.state === 'escaped') {
    // Let the player read the end screen before a restart can fire.
    if (game.time - game.endAt > 0.8 && input.consumeStart()) startRun(game);
    return;
  }

  // Playing.
  if (input.consumePause()) {
    // Swallow any stale start press (Space doubles as jump) so resuming
    // from pause never fires by itself on the next frame.
    input.consumeStart();
    game.state = 'paused';
    return;
  }
  if (input.slideHeld) tryHide(game);
  if (game.bannerTimer > 0) game.bannerTimer -= dt;
  if (game.shake > 0) game.shake -= dt;

  const stage = STAGES[game.stageIndex];
  const turkey = game.turkey;
  updateTurkey(turkey, input, dt, game.speed, game.audio);

  // Hidden in the hay: the run pauses while the farmer searches, and the
  // gap opens back up. Nothing else moves until the turkey pops back out.
  if (!turkey.hidden) {
    const dashBoost = turkey.dashing ? PLAYER.dashSpeed : 0;
    const step = (game.speed + dashBoost) * dt;
    game.distancePx += step;
    game.camX += step;
    game.distanceM = Math.floor(game.distancePx / 14);
    game.score += step * 0.02 * SCORE.metre;
    game.speed = stage.baseSpeed + game.distanceM * 0.12 + game.stageIndex * 20;
  } else if (game.farmer.gap < 110 && game.time - game.tensionAt > 1.1) {
    game.tensionAt = game.time;
    game.audio.tension();
  }

  updateFarmer(game.farmer, dt, turkey.hidden, game.speed);
  if (turkey.hidden) return;

  // A tense two-note pulse while the farmer is breathing down your neck.
  if (game.farmer.gap < 110 && game.time - game.tensionAt > 1.1) {
    game.tensionAt = game.time;
    game.audio.tension();
  }

  const tBox = turkeyBox(turkey);
  const worldX = (box) => ({ ...box, x: box.x - game.camX });

  // Hazards. A hazard marked passed was already cleared — jumping it or
  // sliding under it — and must never hit on a later frame while its sprite
  // is still crossing the bird.
  for (const h of game.world.hazards) {
    if (h.hit || h.passed) continue;
    const hb = worldX(hazardBox(h));
    if (hb.x + hb.w < PLAYER.x - 60) {
      h.passed = true;
      continue;
    }
    if (h.kind === 'branch' || h.kind === 'knife') {
      // Sliding under clears it; standing into it hurts.
      if (boxesOverlap(tBox, hb)) {
        if (turkey.sliding && turkey.y >= GROUND_Y - 1) {
          h.passed = true;
        } else {
          h.hit = true;
          hitObstacle(game, h.kind);
        }
      } else if (hb.x + hb.w < tBox.x && !h.passed) {
        h.passed = true;
        game.score += SCORE.nearMiss;
      }
    } else if (boxesOverlap(tBox, hb)) {
      h.hit = true;
      hitObstacle(game, h.kind);
    } else if (hb.x + hb.w < tBox.x && !h.passed) {
      h.passed = true;
    }
    if (game.state !== 'playing') return;
  }

  // Corn.
  for (const c of game.world.corns) {
    if (c.taken) continue;
    const cb = { x: c.x - game.camX - 14, y: c.y - 20, w: 28, h: 40 };
    if (boxesOverlap(tBox, cb)) {
      c.taken = true;
      game.corn += 1;
      game.score += SCORE.corn;
      game.audio.corn();
    }
  }

  // Farmer caught the turkey.
  if (farmerCaught(game.farmer)) {
    endRun(game, 'caught');
    return;
  }

  // Reached the end of the stage.
  if (game.distancePx >= game.world.lengthPx) nextStage(game);
}

export function drawGame(game, ctx) {
  // After the escape the stage index is past the last stage; keep drawing
  // the kitchen sky behind the end screen instead of crashing.
  const stage = STAGES[Math.min(game.stageIndex, STAGES.length - 1)];
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake * 30, (Math.random() - 0.5) * game.shake * 20);
  }
  drawBackground(ctx, stage, game.camX, game.time);
  if (game.world) {
    drawWorldObjects(ctx, game.world, game.camX, game.time);
    drawFinishGate(ctx, game.world, game.camX);
  }
  if (game.state !== 'title') {
    drawFarmer(ctx, game.farmer, PLAYER.x, game.time);
    drawTurkey(ctx, game.turkey, game.time);
  }
  ctx.restore();

  if (game.state === 'playing' || game.state === 'paused') {
    drawHUD(ctx, {
      score: Math.floor(game.score),
      distanceM: game.distanceM,
      stageName: stage.name,
      lives: game.lives,
      livesMax: LIVES,
      dashFill: 1 - Math.max(0, game.turkey.dashCooldown) / 2.6,
      dashReady: game.turkey.dashCooldown <= 0,
      farmerClose: game.farmer.gap < 120,
      hidden: game.turkey.hidden,
      progress: game.world ? game.distancePx / game.world.lengthPx : 0,
      stageNo: game.stageIndex + 1,
      banner: game.bannerTimer > 0 ? game.banner : '',
      bannerSub: game.bannerTimer > 0 ? game.bannerSub : '',
      time: game.time,
    });
  }
  if (game.state === 'title') drawTitle(ctx, game.best);
  if (game.state === 'paused') drawPaused(ctx);
  if (game.state === 'caught') {
    drawHUD(ctx, {
      score: Math.floor(game.score),
      distanceM: game.distanceM,
      stageName: stage.name,
      lives: game.lives,
      livesMax: LIVES,
      dashFill: 0,
      dashReady: false,
      farmerClose: false,
      hidden: false,
      banner: '',
      bannerSub: '',
      time: game.time,
    });
    drawCaught(ctx, Math.floor(game.score), game.distanceM, stage.name, game.lastHit);
  }
  if (game.state === 'escaped') {
    drawEscaped(ctx, Math.floor(game.score), game.distanceM, game.corn);
  }
}

export function gameSnapshot(game) {
  return {
    state: game.state,
    stage: game.stageIndex + 1,
    score: Math.floor(game.score),
    distanceM: game.distanceM,
    lives: game.lives,
    corn: game.corn,
  };
}
