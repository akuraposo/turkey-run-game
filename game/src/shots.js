// Gobble Run — deterministic screenshot poses.
// ?shot=start  title screen over the farmyard
// ?shot=play   mid-run in the barn, corn ahead, farmer behind
// ?shot=chase  the farmer nearly on the turkey's tail, oven ahead
// ?shot=end    the ESCAPED end screen
// ?seed=N pins the world layout. These poses exist only so the entry's
// screenshots are true renders of the game's own code, taken in a browser.
import { STAGES, PLAYER, GROUND_Y } from './config.js';
import { startRun } from './game.js';
import { buildWorld } from './world.js';

export function applyShot(game, shot, seed) {
  if (shot === 'start') {
    game.world = buildWorld(0, seed);
    game.state = 'title';
    return;
  }
  if (shot === 'play') {
    startRun(game, seed);
    game.stageIndex = 1;
    game.world = buildWorld(1, seed);
    game.distancePx = 5200;
    game.camX = 5200;
    game.distanceM = Math.floor(5200 / 14);
    game.score = 1240;
    game.corn = 9;
    game.speed = STAGES[1].baseSpeed;
    game.turkey.y = GROUND_Y;
    game.turkey.vy = 0;
    game.turkey.jumps = 0;
    game.turkey.invuln = 3;
    game.farmer.gap = 190;
    game.banner = '';
    game.bannerTimer = 0;
    return;
  }
  if (shot === 'chase') {
    startRun(game, seed);
    game.stageIndex = 2;
    game.world = buildWorld(2, seed);
    game.distancePx = 9800;
    game.camX = 9800;
    game.distanceM = Math.floor(9800 / 14);
    game.score = 2680;
    game.corn = 17;
    game.lives = 1;
    game.speed = STAGES[2].baseSpeed;
    game.turkey.y = GROUND_Y - 150;
    game.turkey.vy = -120;
    game.turkey.jumps = 1;
    game.turkey.invuln = 3;
    game.farmer.gap = 78;
    game.banner = '';
    game.bannerTimer = 0;
    return;
  }
  if (shot === 'end') {
    startRun(game, seed);
    game.state = 'escaped';
    game.score = 3420;
    game.distanceM = 3200;
    game.corn = 21;
    return;
  }
  // Unknown shot: plain title screen.
  game.world = buildWorld(0, seed);
  game.state = 'title';
}

export function shotNames() {
  return ['start', 'play', 'chase', 'end'];
}
