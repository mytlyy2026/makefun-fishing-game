// Dawncatch Lake — wiring: canvas, input, sound, the shop buttons, and the
// frame loop. The lake itself lives in world.js; this file only connects it.

import { VIEW } from './config.js';
import { makeRandom, seedFromQuery } from './random.js';
import { createWorld, updateWorld, startDay, say } from './world.js';
import { createInput, clearFrameInput } from './input.js';
import { render } from './render.js';
import { createAudio } from './audio.js';
import { sellAll, buyNextRod, buyOrSelectBait, unsoldValue } from './shop.js';
import { applyShot, shotFromQuery } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const rng = makeRandom(seedFromQuery());
const world = createWorld(rng);
const input = createInput(canvas);
const audio = createAudio();

const shot = shotFromQuery();
if (shot) applyShot(world, shot);

window.__fishing = { world };

function handleShopButton(id) {
  world.shopOpen = true;
  if (id === 'sell') {
    const gain = sellAll(world.ledger);
    world.shopNote = gain > 0 ? `Sold the day's fish for $${gain}!` : 'Nothing to sell yet.';
    if (gain > 0) audio.coin(); else audio.denied();
  } else if (id === 'rod') {
    world.shopNote = buyNextRod(world.ledger);
    audio.coin();
  } else if (id === 'bait1') world.shopNote = buyOrSelectBait(world.ledger, 0);
  else if (id === 'bait2') world.shopNote = buyOrSelectBait(world.ledger, 1);
  else if (id === 'bait3') world.shopNote = buyOrSelectBait(world.ledger, 2);
  say(world, world.shopNote, 3);
}

function newDay() {
  world.ledger.catches = [];
  world.ledger.soldToday = 0;
  world.shopNote = '';
  startDay(world);
}

let prevPhase = world.phase;
function reactToPhase() {
  if (world.phase === prevPhase) return;
  if (world.phase === 'flying') audio.castWhoosh();
  if (world.phase === 'waiting') audio.splash();
  if (world.phase === 'bite') audio.bite();
  if (world.phase === 'fight') audio.hook();
  if (world.phase === 'landed') audio.landed();
  if (prevPhase === 'fight' && world.phase === 'aim') audio.snap();
  prevPhase = world.phase;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (!world.frozen) {
    if (input.mutePressed) {
      const muted = audio.toggleMute();
      say(world, muted ? 'Sound off.' : 'Sound on.', 1.6);
    }
    if (input.clickedShopButton) handleShopButton(input.clickedShopButton);
    if (input.shopPressed) {
      world.shopOpen = !world.shopOpen;
      world.shopNote = world.shopOpen ? `Unsold fish worth $${unsoldValue(world.ledger)}.` : '';
    }
    if (world.phase === 'title' && (input.enterPressed || input.pressed)) {
      audio.unlock();
      startDay(world);
    } else if (world.phase === 'dayend' && input.enterPressed) {
      newDay();
    } else {
      updateWorld(world, dt, input);
    }
    reactToPhase();
    status.textContent = world.message || '';
  }

  render(ctx, world);
  clearFrameInput(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
