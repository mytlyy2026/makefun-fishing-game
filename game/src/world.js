// The lake day: one state machine that walks the angler through aiming,
// casting, waiting, the bite, the fight and the landing, while the clock
// carries dawn through to night and the day's fish change with it.

import { DAY_SECONDS, SPOTS, SURFACE_Y, TIMES } from './config.js';
import { createCast, launchCast, updateFlight, chargePower, moveAim, spotAt, canReach } from './cast.js';
import { makeFish } from './fish.js';
import { createFight, updateFight } from './fight.js';
import { createLedger, recordCatch, currentRod, currentBait } from './shop.js';

export function createWorld(rng) {
  return {
    rng,
    phase: 'title',        // title | aim | flying | waiting | bite | fight | landed | dayend
    cast: createCast(),
    ledger: createLedger(),
    dayT: 8,               // seconds into the day; starts just after dawn
    animT: 0,
    biteIn: 0,
    biteWindow: 0,
    hooked: null,
    fight: null,
    landed: null,
    landedT: 0,
    message: '',
    messageT: 0,
    shopOpen: false,
    shopNote: '',
    ripples: [],
    splashes: [],
    swimmers: seedSwimmers(rng),
    frozen: false,
  };
}

function seedSwimmers(rng) {
  const list = [];
  for (let i = 0; i < 7; i++) {
    list.push({
      x: rng.range(380, 920),
      y: rng.range(SURFACE_Y + 60, 620),
      dir: rng.chance(0.5) ? 1 : -1,
      speed: rng.range(12, 34),
      speciesId: ['dace', 'perch', 'pike', 'carp'][i % 4],
      phase: rng.range(0, 6),
    });
  }
  return list;
}

export function timeOfDay(world) {
  const t = Math.min(0.999, world.dayT / DAY_SECONDS);
  return TIMES[Math.floor(t * TIMES.length)];
}

export function clockText(world) {
  const t = Math.min(0.999, world.dayT / DAY_SECONDS);
  const hour = 6 + t * 14; // 06:00 dawn to 20:00 night
  const hh = Math.floor(hour);
  const mm = Math.floor((hour - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function say(world, text, seconds = 2.6) {
  world.message = text;
  world.messageT = seconds;
}

export function startDay(world) {
  world.phase = 'aim';
  world.dayT = 8;
  world.cast = createCast();
  world.fight = null;
  world.hooked = null;
  say(world, 'A new dawn on Dawncatch Lake. Aim with ← →, hold SPACE to cast.', 4);
}

export function updateWorld(world, dt, input) {
  if (world.frozen) return;
  world.animT += dt;
  world.messageT = Math.max(0, world.messageT - dt);
  updateSwimmers(world, dt);
  updateRipples(world, dt);

  if (world.phase !== 'title' && world.phase !== 'dayend') {
    world.dayT += dt;
    if (world.dayT >= DAY_SECONDS) {
      world.phase = 'dayend';
      say(world, 'Night falls. The day is done — press ENTER for a new day.', 6);
      return;
    }
  }

  if (world.shopOpen) return;

  if (world.phase === 'aim') updateAim(world, dt, input);
  else if (world.phase === 'flying') updateFlying(world, dt);
  else if (world.phase === 'waiting') updateWaiting(world, dt, input);
  else if (world.phase === 'bite') updateBite(world, dt, input);
  else if (world.phase === 'fight') updateFighting(world, dt, input);
  else if (world.phase === 'landed') {
    world.landedT -= dt;
    if (world.landedT <= 0 || input.pressed) {
      world.phase = 'aim';
      world.landed = null;
      world.cast.bobber = null;
    }
  }
}

function updateAim(world, dt, input) {
  if (input.leftPressed) moveAim(world.cast, -1);
  if (input.rightPressed) moveAim(world.cast, 1);
  if (input.clickedSpot !== null) world.cast.spotIndex = input.clickedSpot;
  const rod = currentRod(world.ledger);
  if (input.held) {
    world.cast.charging = true;
    chargePower(world.cast, dt);
  } else if (world.cast.charging) {
    if (!canReach(rod, spotAt(world.cast.spotIndex))) {
      say(world, `The ${rod.name} cannot reach the ${spotAt(world.cast.spotIndex).name} yet — buy a longer rod!`, 3);
      world.cast.charging = false;
      world.cast.power = 0;
      return;
    }
    launchCast(world.cast, rod);
    world.phase = 'flying';
  }
}

function updateFlying(world, dt) {
  const event = updateFlight(world.cast, dt);
  if (event === 'splashed') {
    world.phase = 'waiting';
    world.biteIn = world.rng.range(2.2, 5.2);
    addRipple(world, world.cast.bobber.x, SURFACE_Y + 6, 26);
    say(world, 'Bait in the water… watch the bobber.', 2);
  }
}

function updateWaiting(world, dt, input) {
  const bobber = world.cast.bobber;
  bobber.dip = Math.max(0, bobber.dip - dt * 2);
  if (world.rng.chance(dt * 0.5)) addRipple(world, bobber.x + world.rng.range(-30, 30), SURFACE_Y + 8, 14);
  if (input.pressed) {
    say(world, 'Too soon — you scared it off. Cast again.', 2.2);
    world.phase = 'aim';
    world.cast.bobber = null;
    return;
  }
  world.biteIn -= dt;
  if (world.biteIn <= 0) {
    world.phase = 'bite';
    world.biteWindow = 0.95;
    world.hooked = makeFish(world.rng, bobber.spot.id, timeOfDay(world).id, currentBait(world.ledger).id);
    bobber.dip = 1;
    addRipple(world, bobber.x, SURFACE_Y + 6, 44);
  }
}

function updateBite(world, dt, input) {
  world.cast.bobber.dip = 1;
  world.biteWindow -= dt;
  if (input.pressed) {
    world.fight = createFight(world.hooked);
    world.phase = 'fight';
    say(world, `Hooked a ${world.hooked.species.name}! Read the tension — hold to reel, ease off on surges.`, 3.4);
    return;
  }
  if (world.biteWindow <= 0) {
    say(world, 'It slipped away… watch for the dip and strike fast.', 2.4);
    world.phase = 'aim';
    world.cast.bobber = null;
    world.hooked = null;
  }
}

function updateFighting(world, dt, input) {
  const rod = currentRod(world.ledger);
  const result = updateFight(world.fight, dt, input.held, rod.control, world.rng);
  const bobber = world.cast.bobber;
  if (world.fight.surge > 0 && world.rng.chance(dt * 6)) {
    addSplash(world, bobber.x, SURFACE_Y);
    world.fight.splash = 1;
  }
  if (result === 'caught') {
    const entry = recordCatch(world.ledger, world.fight.fish, timeOfDay(world).name, bobber.spot.name);
    world.landed = { fish: world.fight.fish, entry };
    world.landedT = 4.5;
    world.phase = 'landed';
    world.fight = null;
    addSplash(world, 300, SURFACE_Y);
    say(world, `Landed! ${entry.species.name}, ${entry.kg.toFixed(1)}kg — worth $${entry.value}.`, 4);
  } else if (result === 'snapped') {
    say(world, 'The line snapped! Ease off when it surges.', 3);
    world.phase = 'aim';
    world.fight = null;
    world.cast.bobber = null;
  } else if (result === 'escaped') {
    say(world, 'It shook free in the slack. Keep some tension on.', 3);
    world.phase = 'aim';
    world.fight = null;
    world.cast.bobber = null;
  }
}

function updateSwimmers(world, dt) {
  for (const s of world.swimmers) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 3;
    if (s.x < 360) s.dir = 1;
    if (s.x > 925) s.dir = -1;
  }
}

export function addRipple(world, x, y, r) {
  world.ripples.push({ x, y, r: 4, maxR: r, a: 0.7 });
  if (world.ripples.length > 24) world.ripples.shift();
}

export function addSplash(world, x, y) {
  for (let i = 0; i < 8; i++) {
    world.splashes.push({ x: x + world.rng.range(-14, 14), y, vy: world.rng.range(-160, -60), vx: world.rng.range(-40, 40), life: 0.5 });
  }
}

function updateRipples(world, dt) {
  for (const r of world.ripples) { r.r += dt * 42; r.a -= dt * 0.5; }
  world.ripples = world.ripples.filter((r) => r.a > 0 && r.r < r.maxR + 30);
  for (const s of world.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; s.life -= dt; }
  world.splashes = world.splashes.filter((s) => s.life > 0);
}

export { SPOTS };
