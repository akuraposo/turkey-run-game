// Gobble Run — bootstrap: canvas, the fixed-timestep loop, wiring.
// The loop clamps big frame gaps (a tab switch never teleports the bird),
// and ?shot= poses from shots.js let the maker take true screenshots.
import { VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createGame, updateGame, drawGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = createInput(canvas);
const audio = createAudio();
const game = createGame(input, audio);

// Deterministic poses for screenshots: ?shot=play&seed=7
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '7');
if (shot) applyShot(game, shot, seed);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  updateGame(game, dt);
  drawGame(game, ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A load error should never fail silently in a play-test: show it on the
// page so a missing module is obvious instead of a black canvas.
window.addEventListener('error', (e) => {
  const note = document.createElement('div');
  note.textContent = 'Error: ' + e.message;
  note.style.cssText = 'color:#ff9a9a;font:16px monospace;margin-top:8px';
  document.body.appendChild(note);
});
requestAnimationFrame(frame);

// Exposed for play-testing from the console and the screenshot driver.
window.__gobble = {
  game,
  state: () => game.state,
  score: () => Math.floor(game.score),
};
