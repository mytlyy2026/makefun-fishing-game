// The ledger: every catch is counted and written into the day's log, the
// shop buys the day's fish and sells better gear, and at nightfall the log
// shows what the day was worth.

import { RODS, BAITS } from './config.js';

export function createLedger() {
  return {
    catches: [],        // { species, kg, value, timeName, spotName }
    coins: 12,
    rodIndex: 0,
    baitIndex: 0,
    ownedBaits: ['worm'],
    soldToday: 0,
  };
}

export function recordCatch(ledger, fish, timeName, spotName) {
  const entry = {
    species: fish.species,
    kg: fish.kg,
    value: fish.value,
    timeName,
    spotName,
  };
  ledger.catches.push(entry);
  return entry;
}

export function catchCount(ledger) {
  return ledger.catches.length;
}

export function todayValue(ledger) {
  return unsoldValue(ledger) + ledger.soldToday;
}

export function unsoldValue(ledger) {
  return ledger.catches.reduce((sum, c) => sum + (c.sold ? 0 : c.value), 0);
}

export function biggestCatch(ledger) {
  let best = null;
  for (const c of ledger.catches) if (!best || c.kg > best.kg) best = c;
  return best;
}

export function sellAll(ledger) {
  const gain = unsoldValue(ledger);
  ledger.coins += gain;
  ledger.soldToday += gain;
  // keep each entry's price in the log; only its sold flag changes
  ledger.catches = ledger.catches.map((c) => ({ ...c, sold: true }));
  return gain;
}

export function currentRod(ledger) {
  return RODS[ledger.rodIndex];
}

export function currentBait(ledger) {
  return BAITS[ledger.baitIndex];
}

export function buyNextRod(ledger) {
  const next = RODS[ledger.rodIndex + 1];
  if (!next) return 'You already own the best rod.';
  if (ledger.coins < next.price) return `Need $${next.price} for the ${next.name}.`;
  ledger.coins -= next.price;
  ledger.rodIndex += 1;
  return `${next.name} bought — farther casts, steadier fights!`;
}

export function buyOrSelectBait(ledger, baitIndex) {
  const bait = BAITS[baitIndex];
  if (!bait) return '';
  if (ledger.ownedBaits.includes(bait.id)) {
    ledger.baitIndex = baitIndex;
    return `Now fishing with ${bait.name}.`;
  }
  if (ledger.coins < bait.price) return `Need $${bait.price} for ${bait.name}.`;
  ledger.coins -= bait.price;
  ledger.ownedBaits.push(bait.id);
  ledger.baitIndex = baitIndex;
  return `${bait.name} bought — different fish will come!`;
}

export function daySummary(ledger) {
  const best = biggestCatch(ledger);
  return {
    count: catchCount(ledger),
    worth: todayValue(ledger),
    coins: ledger.coins,
    best: best ? `${best.species.name} ${best.kg.toFixed(1)}kg` : 'nothing yet',
  };
}
