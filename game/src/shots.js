// Deterministic screenshot scenes: ?shot=start|cast|bite|catch&seed=1 sets
// the lake to a fixed, honest moment of play — same seed, same frame, every
// time. Each scene keeps the whole game in view: water, line, fish, the
// catch count and the log that prices the day.

import { SURFACE_Y } from './config.js';
import { speciesById, fishValue } from './fish.js';
import { recordCatch } from './shop.js';
import { addRipple, say } from './world.js';

function seedLedger(world) {
  const perch = speciesById('perch');
  const dace = speciesById('dace');
  const pike = speciesById('pike');
  recordCatch(world.ledger, { species: perch, kg: 0.8, value: fishValue(perch, 0.8) }, 'Dawn', 'Reed Bed');
  recordCatch(world.ledger, { species: dace, kg: 0.4, value: fishValue(dace, 0.4) }, 'Dawn', 'Reed Bed');
  recordCatch(world.ledger, { species: pike, kg: 2.1, value: fishValue(pike, 2.1) }, 'Morning', 'Bridge Shadow');
  world.ledger.coins = 26;
}

function putBobber(world, spotIndex) {
  const spots = [
    { id: 'reeds', name: 'Reed Bed', x: 440, depth: 120 },
    { id: 'deep', name: 'Deep Pool', x: 660, depth: 300 },
    { id: 'bridge', name: 'Bridge Shadow', x: 888, depth: 200 },
  ];
  world.cast.spotIndex = spotIndex;
  world.cast.bobber = { x: spots[spotIndex].x, y: SURFACE_Y + 4, dip: 0, spot: spots[spotIndex] };
}

export function applyShot(world, name) {
  world.animT = 2.0;
  seedLedger(world);

  if (name === 'start') {
    world.phase = 'title';
    world.dayT = 10;
    putBobber(world, 0);
    addRipple(world, 440, SURFACE_Y + 6, 40);
    say(world, 'Dawn at the Reed Bed — a Sunperch is nosing the bait.', 99);
  } else if (name === 'cast') {
    world.phase = 'flying';
    world.dayT = 64;
    world.cast.spotIndex = 1;
    world.cast.flying = {
      t: 0.6,
      fromX: 336,
      fromY: 168,
      toX: 660,
      toY: SURFACE_Y + 4,
      spot: { id: 'deep', name: 'Deep Pool', x: 660, depth: 300 },
      landedX: 660,
    };
    world.swimmers[0] = { x: 656, y: SURFACE_Y + 96, dir: -1, speed: 0, speciesId: 'carp', phase: 1.4 };
    say(world, 'Casting to the Deep Pool — big Mirror Carp live down there.', 99);
  } else if (name === 'bite') {
    // the instant after the strike: the pike is on, the line is taut, and a
    // surge is telegraphed — the moment the fight asks to be read
    world.phase = 'fight';
    world.dayT = 152;
    putBobber(world, 1);
    world.cast.bobber.dip = 1;
    const pike = speciesById('pike');
    world.hooked = { species: pike, kg: 2.4, value: fishValue(pike, 2.4) };
    world.fight = {
      fish: world.hooked,
      tension: 64,
      distance: 72,
      surge: 0,
      surgeWarn: 0.4,
      nextSurgeIn: 2,
      reeling: true,
      done: null,
      splash: 1,
    };
    addRipple(world, 660, SURFACE_Y + 6, 52);
    addRipple(world, 660, SURFACE_Y + 6, 30);
    for (let i = 0; i < 7; i++) {
      world.splashes.push({ x: 548 + i * 9, y: SURFACE_Y + 2, vy: -70 - i * 8, vx: -18 + i * 6, life: 0.5 });
    }
    say(world, 'Struck! A Reed Pike is on — read the tension, ease off on the surge!', 99);
  } else if (name === 'catch') {
    world.phase = 'landed';
    world.dayT = 16;
    world.cast.spotIndex = 2;
    const koi = speciesById('koi');
    const fish = { species: koi, kg: 2.8, value: fishValue(koi, 2.8) };
    const entry = recordCatch(world.ledger, fish, 'Dawn', 'Bridge Shadow');
    world.landed = { fish, entry };
    world.landedT = 99;
    world.shopNote = 'Sell the Golden Koi, or keep fishing?';
    say(world, 'Landed! Golden Koi, 2.8kg — worth $126.', 99);
  }

  world.frozen = true;
  return world;
}

export function shotFromQuery() {
  const q = new URLSearchParams(location.search);
  return q.get('shot');
}
