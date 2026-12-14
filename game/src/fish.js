// Fish: which species bites where and when, how heavy it is, and how each
// species is drawn so it looks like itself — a long green pike with spots,
// a whiskered catfish, a golden koi with orange patches, and so on.

import { SPECIES } from './config.js';

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// The lake's rulebook: a species only bites at its spots, in its times of
// day, and favours its bait. Everything else is a rare stray.
export function pickSpecies(rng, spotId, timeId, baitId) {
  const weighted = [];
  for (const sp of SPECIES) {
    let w = 1;
    if (sp.spots.includes(spotId)) w += 9;
    if (sp.times.includes(timeId)) w += 9;
    if (sp.bait === baitId) w += 7;
    if (sp.id === 'koi') w *= 0.35; // the golden koi stays rare
    weighted.push({ sp, w });
  }
  let total = 0;
  for (const e of weighted) total += e.w;
  let roll = rng.next() * total;
  for (const e of weighted) {
    roll -= e.w;
    if (roll <= 0) return e.sp;
  }
  return weighted[weighted.length - 1].sp;
}

export function rollWeight(rng, species) {
  const t = Math.pow(rng.next(), 1.6); // most fish are modest, a few are trophies
  return +(species.minKg + t * (species.maxKg - species.minKg)).toFixed(1);
}

export function fishValue(species, kg) {
  return Math.max(1, Math.round(kg * species.pricePerKg));
}

export function makeFish(rng, spotId, timeId, baitId) {
  const species = pickSpecies(rng, spotId, timeId, baitId);
  const kg = rollWeight(rng, species);
  return { species, kg, value: fishValue(species, kg) };
}

// Draw one fish centred at (x, y), facing `dir` (+1 right, -1 left), scaled
// by weight so a heavy catch visibly looks heavier than a small one.
export function drawFish(ctx, species, x, y, dir, scale, wiggle) {
  const len = species.len * scale;
  const tall = species.tall * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(wiggle) * 0.08);

  // tail fin, sweeping with the wiggle
  const sweep = Math.sin(wiggle * 2) * tall * 0.35;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.72, -tall * 0.85 + sweep);
  ctx.lineTo(-len * 0.66, sweep);
  ctx.lineTo(-len * 0.72, tall * 0.85 + sweep);
  ctx.closePath();
  ctx.fill();

  // body
  const grad = ctx.createLinearGradient(0, -tall, 0, tall);
  grad.addColorStop(0, species.color);
  grad.addColorStop(0.65, species.color);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, tall * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,45,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -tall * 0.5);
  ctx.quadraticCurveTo(len * 0.02, -tall * 1.05, len * 0.2, -tall * 0.45);
  ctx.closePath();
  ctx.fill();

  drawPattern(ctx, species, len, tall);

  // eye and mouth
  ctx.fillStyle = '#10222e';
  ctx.beginPath();
  ctx.arc(len * 0.33, -tall * 0.12, Math.max(2, tall * 0.11), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.35, -tall * 0.16, Math.max(0.8, tall * 0.04), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,46,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(len * 0.47, tall * 0.08, tall * 0.16, 0.4, 2.2);
  ctx.stroke();

  ctx.restore();
}

function drawPattern(ctx, species, len, tall) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, tall * 0.62, 0, 0, Math.PI * 2);
  ctx.clip();
  if (species.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(120,45,0,0.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.17, -tall, len * 0.07, tall * 2);
  } else if (species.pattern === 'spots') {
    ctx.fillStyle = 'rgba(230,240,200,0.8)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.35 + (i % 5) * len * 0.16, -tall * 0.25 + Math.floor(i / 5) * tall * 0.45, tall * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(120,85,20,0.5)';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      ctx.beginPath();
      ctx.arc(-len * 0.35 + c * len * 0.13, -tall * 0.3 + r * tall * 0.3, tall * 0.2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = 'rgba(255,90,40,0.8)';
    ctx.beginPath(); ctx.ellipse(-len * 0.2, -tall * 0.12, len * 0.1, tall * 0.22, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.08, tall * 0.14, len * 0.08, tall * 0.18, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.26, -tall * 0.2, len * 0.06, tall * 0.14, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-len * 0.02, -tall * 0.28, len * 0.07, tall * 0.15, 0, 0, Math.PI * 2); ctx.fill();
  } else if (species.pattern === 'whiskers') {
    ctx.strokeStyle = 'rgba(220,220,240,0.9)';
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.44, tall * 0.14 * s);
      ctx.quadraticCurveTo(len * 0.62, tall * 0.3 * s, len * 0.74, tall * 0.16 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function scaleForWeight(species, kg) {
  const t = (kg - species.minKg) / Math.max(0.1, species.maxKg - species.minKg);
  return 0.75 + t * 0.65;
}
