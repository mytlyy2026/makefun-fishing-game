// Casting: aim at a spot, hold to charge the throw, let go to send the
// bait flying. A better rod reaches farther spots and steadies the fight.

import { SPOTS, SURFACE_Y, ROD_TIP } from './config.js';

export function createCast() {
  return { spotIndex: 1, power: 0, charging: false, flying: null, bobber: null };
}

export function spotAt(index) {
  return SPOTS[Math.max(0, Math.min(SPOTS.length - 1, index))];
}

export function moveAim(cast, delta) {
  cast.spotIndex = Math.max(0, Math.min(SPOTS.length - 1, cast.spotIndex + delta));
}

export function chargePower(cast, dt) {
  cast.power = Math.min(100, cast.power + dt * 95);
}

// How far a full-power cast lands, in lake x coordinates, for this rod.
export function maxReachX(rod) {
  return ROD_TIP.x + 760 * rod.reach;
}

export function canReach(rod, spot) {
  return spot.x <= maxReachX(rod) + 40;
}

export function launchCast(cast, rod) {
  const spot = spotAt(cast.spotIndex);
  const reach = Math.min(spot.x, ROD_TIP.x + (cast.power / 100) * 760 * rod.reach);
  const targetX = Math.max(360, reach);
  cast.flying = {
    t: 0,
    fromX: ROD_TIP.x,
    fromY: ROD_TIP.y,
    toX: targetX,
    toY: SURFACE_Y + 4,
    spot,
    landedX: targetX,
  };
  cast.charging = false;
  cast.power = 0;
  return cast.flying;
}

export function updateFlight(cast, dt) {
  const f = cast.flying;
  if (!f) return null;
  f.t += dt * 1.7;
  if (f.t >= 1) {
    cast.bobber = { x: f.toX, y: SURFACE_Y + 4, dip: 0, spot: f.spot };
    cast.flying = null;
    return 'splashed';
  }
  return null;
}

export function flightPoint(f) {
  const t = Math.min(1, f.t);
  const x = f.fromX + (f.toX - f.fromX) * t;
  const arc = Math.sin(t * Math.PI) * 74;
  const y = f.fromY + (f.toY - f.fromY) * t - arc;
  return { x, y };
}
