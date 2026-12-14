// Rendering: sky and water carry the mood, the line shows its tension, and
// the interface hugs the edges — top bar, right-hand catch log and shop,
// bottom gear strip — so the lake itself stays the picture.

import { VIEW, SURFACE_Y, ROD_TIP, SPOTS, COLORS } from './config.js';
import { drawFish, speciesById, scaleForWeight } from './fish.js';
import { flightPoint, spotAt } from './cast.js';
import { tensionBand, fightHint } from './fight.js';
import { catchCount, todayValue, unsoldValue, biggestCatch, currentRod, currentBait } from './shop.js';
import { timeOfDay, clockText } from './world.js';
import { SHOP_BUTTONS } from './input.js';

export function render(ctx, world) {
  const time = timeOfDay(world);
  drawSky(ctx, world, time);
  drawWater(ctx, world, time);
  drawSpots(ctx, world);
  drawSwimmers(ctx, world);
  drawDockAndAngler(ctx, world);
  drawLineAndFish(ctx, world);
  drawEffects(ctx, world);
  drawHud(ctx, world, time);
  drawOverlays(ctx, world);
}

function drawSky(ctx, world, time) {
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  g.addColorStop(0, time.sky[0]);
  g.addColorStop(1, time.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, SURFACE_Y);

  // sun by day, moon at night
  const sx = 180 + time.sun * 820;
  const sy = 150 - Math.sin(time.sun * Math.PI) * 95;
  if (time.id === 'night') {
    ctx.fillStyle = '#f4f1d8';
    ctx.beginPath(); ctx.arc(1080, 62, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = time.sky[0];
    ctx.beginPath(); ctx.arc(1092, 54, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 173) % 1260 + 10;
      const y = (i * 67) % 150 + 12;
      ctx.fillRect(x, y, 2.4, 2.4);
    }
  } else {
    const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(0.35, 'rgba(255,214,120,0.55)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 95, sy - 95, 190, 190);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  }

  // slow clouds
  ctx.fillStyle = time.id === 'night' ? 'rgba(40,55,95,0.8)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + world.animT * 6) % 1400) - 60;
    const cy = 42 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 36, cy + 5, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // far treeline
  ctx.fillStyle = time.id === 'night' ? '#16283e' : '#4a7a5c';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const h = 34 + Math.sin(x * 0.021) * 14 + Math.sin(x * 0.007 + 2) * 10;
    ctx.lineTo(x, SURFACE_Y - h);
  }
  ctx.lineTo(VIEW.width, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = time.id === 'night' ? '#0f1e30' : '#3a6649';
  for (let x = 24; x < VIEW.width; x += 64) {
    const h = 30 + ((x * 37) % 22);
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y - 6);
    ctx.lineTo(x + 13, SURFACE_Y - 6 - h);
    ctx.lineTo(x + 26, SURFACE_Y - 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, world, time) {
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW.height);
  g.addColorStop(0, time.water);
  g.addColorStop(0.45, '#1d5a75');
  g.addColorStop(1, '#0d3247');
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE_Y, VIEW.width, VIEW.height - SURFACE_Y);

  // light rays under the surface
  ctx.save();
  ctx.globalAlpha = time.id === 'night' ? 0.05 : 0.13;
  ctx.fillStyle = '#cfeeff';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 170 + Math.sin(world.animT * 0.4 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 46, SURFACE_Y);
    ctx.lineTo(x + 120, VIEW.height);
    ctx.lineTo(x + 30, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // lake bed, plants and rocks
  ctx.fillStyle = '#0a2a3d';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 60) ctx.lineTo(x, 676 + Math.sin(x * 0.013) * 10);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,170,120,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const x = 380 + i * 72;
    const sway = Math.sin(world.animT * 1.2 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 690);
    ctx.quadraticCurveTo(x + sway, 640, x + sway * 1.6, 598 - (i % 3) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,140,150,0.5)';
  for (const [x, y, r] of [[560, 668, 22], [820, 678, 28], [1080, 664, 20], [700, 686, 16]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  }

  // surface sparkle
  ctx.strokeStyle = 'rgba(230,250,255,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const x = ((i * 131 + world.animT * 22) % 1240) + 20;
    const y = SURFACE_Y + 3 + (i % 3) * 5;
    const w = 12 + (i % 4) * 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillRect(0, SURFACE_Y - 1.5, VIEW.width, 3);
}

function drawSpots(ctx, world) {
  const selected = world.cast.spotIndex;
  SPOTS.forEach((spot, i) => {
    const isSel = i === selected && (world.phase === 'aim' || world.phase === 'title');
    // marker ring on the surface
    ctx.strokeStyle = isSel ? COLORS.gold : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = isSel ? 3.5 : 2;
    ctx.beginPath();
    ctx.ellipse(spot.x, SURFACE_Y + 8, 64, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (isSel) {
      ctx.beginPath();
      ctx.ellipse(spot.x, SURFACE_Y + 8, 40 + Math.sin(world.animT * 3) * 5, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // name sign above the water
    ctx.font = 'bold 15px system-ui, sans-serif';
    const label = spot.short || spot.name.toUpperCase();
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = isSel ? 'rgba(90,64,0,0.85)' : 'rgba(8,28,44,0.72)';
    roundRect(ctx, spot.x - w / 2, SURFACE_Y - 46, w, 24, 6);
    ctx.fill();
    ctx.fillStyle = isSel ? COLORS.gold : COLORS.text;
    ctx.textAlign = 'center';
    ctx.fillText(label, spot.x, SURFACE_Y - 29);
  });

  // reeds at the first spot
  ctx.strokeStyle = '#3f7d4e';
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 9; i++) {
    const x = 372 + i * 16;
    const sway = Math.sin(world.animT * 1.4 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y + 26);
    ctx.quadraticCurveTo(x + sway, SURFACE_Y - 30, x + sway * 1.7, SURFACE_Y - 62 - (i % 3) * 12);
    ctx.stroke();
  }
  // the bridge over the third spot, clear of the log panel
  ctx.fillStyle = '#6d4c2f';
  ctx.fillRect(806, SURFACE_Y - 118, 142, 16);
  ctx.fillRect(818, SURFACE_Y - 118, 13, 150);
  ctx.fillRect(922, SURFACE_Y - 118, 13, 150);
  ctx.fillStyle = '#85603c';
  for (let x = 810; x < 942; x += 24) ctx.fillRect(x, SURFACE_Y - 140, 7, 24);
  ctx.fillRect(806, SURFACE_Y - 144, 142, 8);
  ctx.fillStyle = 'rgba(6,24,40,0.35)';
  ctx.fillRect(812, SURFACE_Y, 130, 190);
}

function drawSwimmers(ctx, world) {
  ctx.save();
  ctx.globalAlpha = 0.62;
  for (const s of world.swimmers) {
    drawFish(ctx, speciesById(s.speciesId), s.x, s.y + Math.sin(s.phase) * 6, s.dir, 0.62, s.phase * 2);
  }
  ctx.restore();
}

function drawDockAndAngler(ctx, world) {
  // dock planks and posts
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(28, SURFACE_Y + 2, 262, 14);
  ctx.fillStyle = '#5f4529';
  for (let x = 34; x < 282; x += 30) ctx.fillRect(x, SURFACE_Y + 2, 3, 14);
  ctx.fillRect(60, SURFACE_Y + 14, 12, 90);
  ctx.fillRect(246, SURFACE_Y + 14, 12, 90);

  const ax = 196;
  const ay = SURFACE_Y + 2; // feet on the dock
  const tension = world.fight ? world.fight.tension : 0;
  const bend = tension * 0.35 + (world.phase === 'bite' ? 22 : 0);

  // legs, body, head, hat
  ctx.strokeStyle = '#274b63';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax - 14, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 16, ay); ctx.stroke();
  ctx.strokeStyle = '#d8434f';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(ax, ay - 52); ctx.lineTo(ax + 4, ay - 96); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(ax + 6, ay - 112, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4b942';
  ctx.beginPath(); ctx.ellipse(ax + 6, ay - 122, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(ax - 6, ay - 136, 24, 13);
  // arms to the rod handle
  ctx.strokeStyle = '#d8434f';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(ax + 4, ay - 90); ctx.lineTo(ax + 34, ay - 76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 4, ay - 86); ctx.lineTo(ax + 52, ay - 84); ctx.stroke();

  // the rod, bending under tension
  const tipX = ROD_TIP.x - bend * 0.5;
  const tipY = ROD_TIP.y + bend;
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(ax + 30, ay - 74);
  ctx.quadraticCurveTo(ax + 96, ay - 108 + bend * 0.4, tipX, tipY);
  ctx.stroke();
  world._rodTip = { x: tipX, y: tipY };

  // tackle box and bucket on the dock
  ctx.fillStyle = '#2e7d6b';
  ctx.fillRect(96, ay - 22, 42, 22);
  ctx.fillStyle = '#256857';
  ctx.fillRect(96, ay - 26, 42, 6);
  ctx.fillStyle = '#90a4ae';
  ctx.beginPath();
  ctx.moveTo(238, ay - 24); ctx.lineTo(262, ay - 24); ctx.lineTo(258, ay); ctx.lineTo(242, ay);
  ctx.closePath(); ctx.fill();
}

function lineColor(world) {
  if (!world.fight) return 'rgba(240,250,255,0.9)';
  const band = tensionBand(world.fight.tension);
  if (band === 'danger') return COLORS.bad;
  if (band === 'green') return COLORS.good;
  return COLORS.warn;
}

function drawLineAndFish(ctx, world) {
  const tip = world._rodTip || ROD_TIP;
  const cast = world.cast;

  if (cast.flying) {
    const p = flightPoint(cast.flying);
    ctx.strokeStyle = 'rgba(240,250,255,0.95)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + p.x) / 2, Math.min(tip.y, p.y) - 24, p.x, p.y);
    ctx.stroke();
    // the bait in flight, trailing a dotted glint so the cast reads at a glance
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath(); ctx.arc(p.x - i * 13, p.y + i * 4, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ff5252';
    ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y - 3, 3.4, 0, Math.PI * 2); ctx.fill();
    return;
  }

  if (world.phase === 'landed' && world.landed) {
    drawLandedFish(ctx, world);
    return;
  }

  if (!cast.bobber) {
    // idle: line hangs from the rod tip to the dock, lure ready
    ctx.strokeStyle = 'rgba(240,250,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 14, tip.y + 66, tip.x + 4, tip.y + 104);
    ctx.stroke();
    ctx.fillStyle = '#ff5252';
    ctx.beginPath(); ctx.arc(tip.x + 4, tip.y + 108, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }

  const bobber = cast.bobber;
  const dipY = bobber.dip * 12;
  const bobY = SURFACE_Y + 4 + dipY + Math.sin(world.animT * 2.2) * 2;

  // where the fish is: approaching in the wait, on the hook after the bite
  let fish = null;
  let fishX = bobber.x + 56;
  let fishY = SURFACE_Y + 92;
  let fishScale = 0.9;
  if (world.phase === 'waiting' || world.phase === 'title') {
    fish = speciesById('perch');
    fishX = bobber.x + 64 - Math.sin(world.animT * 0.7) * 10;
    fishY = SURFACE_Y + 84;
  } else if (world.hooked || world.fight) {
    fish = (world.fight ? world.fight.fish : world.hooked).species;
    const kg = (world.fight ? world.fight.fish : world.hooked).kg;
    fishScale = scaleForWeight(fish, kg);
    if (world.fight) {
      const d = world.fight.distance / 100;
      fishX = 310 + d * (bobber.x - 310);
      fishY = SURFACE_Y + 60 + d * (bobber.spot.depth * 0.55);
    } else {
      fishX = bobber.x + 40;
      fishY = SURFACE_Y + 78;
    }
  }

  // the line: rod tip to bobber, then down to the fish's mouth
  const mouthX = fish ? fishX - fish.len * fishScale * 0.47 : bobber.x;
  const mouthY = fish ? fishY + 4 : bobY + 30;
  const tension = world.fight ? world.fight.tension : 12;
  ctx.strokeStyle = lineColor(world);
  ctx.lineWidth = 1.6 + tension / 34;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = Math.max(4, 46 - tension * 0.42);
  ctx.quadraticCurveTo((tip.x + bobber.x) / 2, Math.max(tip.y, bobY) + sag, bobber.x, bobY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bobber.x, bobY);
  ctx.quadraticCurveTo(bobber.x + 8, (bobY + mouthY) / 2, mouthX, mouthY);
  ctx.stroke();

  // the fish on the end of the line
  if (fish) {
    if (world.fight && world.fight.surgeWarn > 0) {
      ctx.fillStyle = 'rgba(255,107,94,0.28)';
      ctx.beginPath(); ctx.arc(fishX, fishY, fish.len * fishScale * 0.62, 0, Math.PI * 2); ctx.fill();
    }
    const wiggle = world.animT * (world.fight ? 9 : 4);
    drawFish(ctx, fish, fishX, fishY, -1, fishScale, wiggle);
  }

  // the bobber
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath(); ctx.arc(bobber.x, bobY + 3, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.beginPath(); ctx.arc(bobber.x, bobY, 7, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(bobber.x - 1.6, bobY - 13, 3.2, 8);
}

function drawLandedFish(ctx, world) {
  const { fish } = world.landed;
  const scale = scaleForWeight(fish.species, fish.kg) * 1.35;
  const x = 330;
  const y = SURFACE_Y - 52 + Math.sin(world.animT * 5) * 4;
  // head toward the angler, mouth on the line — the catch's weight on show
  drawFish(ctx, fish.species, x, y, -1, scale, world.animT * 7);
  // droplets flying off the catch
  ctx.fillStyle = 'rgba(210,240,255,0.9)';
  for (let i = 0; i < 10; i++) {
    const dx = Math.sin(i * 2.4 + world.animT * 3) * 60;
    const dy = Math.cos(i * 1.9) * 26 + 18;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  const tip = world._rodTip || ROD_TIP;
  ctx.strokeStyle = 'rgba(240,250,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(tip.x - 8, y - 40, x - fish.species.len * scale * 0.47, y + 3);
  ctx.stroke();
}

function drawEffects(ctx, world) {
  ctx.strokeStyle = 'rgba(225,248,255,0.8)';
  for (const r of world.ripples) {
    ctx.globalAlpha = Math.max(0, r.a);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(225,248,255,0.95)';
  for (const s of world.splashes) {
    ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHud(ctx, world, time) {
  const ledger = world.ledger;
  // top bar: title, clock, catch count, the day's worth, coins
  panel(ctx, 10, 8, 1260, 50);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('DAWNCATCH LAKE', 24, 41);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${clockText(world)}  ${time.name}`, 330, 41);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = COLORS.good;
  ctx.fillText(`CATCH  ${catchCount(ledger)}`, 560, 42);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`TODAY  $${todayValue(ledger)}`, 740, 42);
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`COINS  $${ledger.coins}`, 960, 42);

  drawLogPanel(ctx, world);
  drawShopPanel(ctx, world);
  drawBottomStrip(ctx, world);
  drawActionBar(ctx, world);

  const overlayCarriesText = world.phase === 'title' || world.phase === 'landed' || world.phase === 'dayend';
  if (!overlayCarriesText && world.messageT > 0 && world.message) {
    ctx.font = 'bold 21px system-ui, sans-serif';
    const w = Math.min(800, ctx.measureText(world.message).width + 36);
    panel(ctx, 470 - w / 2, 66, w, 38);
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'center';
    ctx.fillText(world.message, 470, 92);
  }
}

function drawLogPanel(ctx, world) {
  const ledger = world.ledger;
  panel(ctx, 952, 66, 318, 392);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('CATCH LOG', 968, 96);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`Today's catch is worth $${todayValue(ledger)}`, 968, 122);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.beginPath(); ctx.moveTo(968, 132); ctx.lineTo(1254, 132); ctx.stroke();

  const rows = ledger.catches.slice(-5);
  ctx.font = '16px system-ui, sans-serif';
  if (rows.length === 0) {
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('No fish yet — the lake is waiting.', 968, 160);
  }
  rows.forEach((c, i) => {
    const y = 158 + i * 34;
    const fresh = world.landed && world.landed.entry === c;
    if (fresh) {
      ctx.fillStyle = 'rgba(255,213,79,0.22)';
      roundRect(ctx, 962, y - 20, 298, 30, 6);
      ctx.fill();
    }
    drawFish(ctx, c.species, 988, y - 5, 1, 0.32, 1.2);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${c.species.name}`, 1016, y);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`${c.kg.toFixed(1)}kg · ${c.spotName}`, 1016, y + 17);
    ctx.fillStyle = c.sold ? COLORS.dim : COLORS.gold;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(c.sold ? 'sold' : `$${c.value}`, 1254, y + 2);
    ctx.textAlign = 'left';
  });

  // the lake guide: which fish keeps which spot and hour — depth you can read
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.beginPath(); ctx.moveTo(968, 320); ctx.lineTo(1254, 320); ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('LAKE GUIDE — spot · hour · bait', 968, 340);
  ctx.font = '14.5px system-ui, sans-serif';
  ctx.fillStyle = COLORS.text;
  const guide = [
    'Sunperch — Reed Bed · dawn · worms',
    'Mirror Carp — Deep Pool · noon · corn',
    'Reed Pike — reeds/bridge · dusk · lure',
    'Dusk Catfish — deep · night · corn',
    'Golden Koi — Bridge · dawn · corn ★',
  ];
  guide.forEach((line, i) => ctx.fillText(line, 968, 360 + i * 18));

  const best = biggestCatch(ledger);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(best ? `Biggest today: ${best.species.name} ${best.kg.toFixed(1)}kg` : 'Biggest today: —', 968, 452);
}

function drawShopPanel(ctx, world) {
  const ledger = world.ledger;
  panel(ctx, 952, 466, 318, 200);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('LAKESIDE SHOP', 968, 492);
  ctx.fillStyle = COLORS.text;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Rod: ${currentRod(ledger).name} · Bait: ${currentBait(ledger).name}`, 968, 516);
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`Unsold fish: $${unsoldValue(ledger)} · press S or click`, 968, 537);
  for (const b of SHOP_BUTTONS) {
    ctx.fillStyle = 'rgba(46,125,107,0.9)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,240,220,0.6)';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 5);
    ctx.textAlign = 'left';
  }
  if (world.shopNote) {
    ctx.fillStyle = COLORS.warn;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(world.shopNote.slice(0, 44), 968, 656);
  }
}

function drawBottomStrip(ctx, world) {
  panel(ctx, 10, 596, 428, 114);
  const spot = spotAt(world.cast.spotIndex);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`Spot: ${spot.name} — ${spot.note}`, 24, 624);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('← → choose spot · hold SPACE to charge · release to cast', 24, 648);
  ctx.fillText('Tap SPACE on the bite · hold to reel, ease off on surges', 24, 670);
  ctx.fillText('S shop · M mute · ENTER new day', 24, 692);
}

function drawActionBar(ctx, world) {
  const x = 456;
  const y = 640;
  const w = 470;
  if (world.phase === 'aim' && world.cast.charging) {
    bar(ctx, x, y, w, world.cast.power / 100, COLORS.gold, `CAST POWER  ${Math.round(world.cast.power)}%`);
  } else if (world.phase === 'fight' && world.fight) {
    const t = world.fight.tension;
    const color = tensionBand(t) === 'danger' ? COLORS.bad : tensionBand(t) === 'green' ? COLORS.good : COLORS.warn;
    bar(ctx, x, y, w, t / 100, color, `LINE TENSION  ${Math.round(t)}%`);
    // the green band the player aims to stay inside
    ctx.strokeStyle = COLORS.good;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + w * 0.45, y - 3, w * 0.37, 32);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fightHint(world.fight), x + w / 2, y - 14);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`Fish distance: ${Math.round(world.fight.distance)}%`, x + w / 2, y + 48);
  } else if (world.phase === 'waiting') {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Watch the bobber… strike when it dips!', x + w / 2, y + 20);
  } else if (world.phase === 'aim') {
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hold SPACE to charge your cast', x + w / 2, y + 20);
  }
}

function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(8,28,44,0.85)';
  roundRect(ctx, x - 6, y - 8, w + 12, 42, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x, y, w, 20, 6);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(8, w * Math.min(1, frac)), 20, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 15);
}

function drawOverlays(ctx, world) {
  if (world.phase === 'bite') {
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(8,28,44,0.55)';
    ctx.fillText('BITE!  PRESS SPACE!', 484, 178);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('BITE!  PRESS SPACE!', 480, 174);
  }
  if (world.phase === 'fight' && world.fight && world.fight.surgeWarn > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(8,28,44,0.55)';
    ctx.fillText('SURGE COMING — EASE OFF!', 484, 178);
    ctx.fillStyle = COLORS.bad;
    ctx.fillText('SURGE COMING — EASE OFF!', 480, 174);
  }
  if (world.phase === 'title') {
    panel(ctx, 300, 76, 360, 118);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('DAWNCATCH LAKE', 480, 118);
    ctx.fillStyle = COLORS.text;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('A day of fishing: spots, gear, and fish', 480, 146);
    ctx.fillText('that fight back. Press ENTER to start.', 480, 170);
  }
  if (world.phase === 'landed' && world.landed) {
    const { fish, entry } = world.landed;
    panel(ctx, 520, 84, 300, 108);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.good;
    ctx.font = 'bold 27px system-ui, sans-serif';
    ctx.fillText('CAUGHT!', 670, 120);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText(`${entry.species.name} · ${entry.kg.toFixed(1)}kg`, 670, 150);
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`Worth $${entry.value} — logged!`, 670, 178);
    void fish;
  }
  if (world.phase === 'dayend') {
    panel(ctx, 330, 110, 300, 190);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('DAY OVER', 480, 152);
    ctx.fillStyle = COLORS.text;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Fish caught: ${catchCount(world.ledger)}`, 480, 188);
    ctx.fillText(`The day was worth $${todayValue(world.ledger)}`, 480, 216);
    ctx.fillText(`Coins in pocket: $${world.ledger.coins}`, 480, 244);
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('Press ENTER for a new dawn.', 480, 276);
  }
}
