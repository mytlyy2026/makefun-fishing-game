// The fight: landing a fish is reading, not mashing. Hold to reel and the
// tension climbs; let go and it eases. The fish telegraphs a surge — reel
// through a surge and the line snaps. Reel while the tension sits in the
// green band and the fish comes closer; let it run slack and it drifts away.

export function createFight(fish) {
  return {
    fish,
    tension: 30,          // 0 slack … 100 the line snaps
    distance: 100,        // 100 far out … 0 at the dock, caught
    surge: 0,             // seconds left in a telegraphed surge
    surgeWarn: 0,         // seconds of warning before the surge hits
    nextSurgeIn: 2.2,
    reeling: false,
    done: null,           // 'caught' | 'snapped' | 'escaped'
    splash: 0,
  };
}

export function updateFight(fight, dt, reeling, rodControl, rng) {
  if (fight.done) return fight.done;
  fight.reeling = reeling;
  const strength = fight.fish.species.fight;

  // surge cycle: warn, surge, rest — the player reads the warning flash
  if (fight.surgeWarn > 0) {
    fight.surgeWarn -= dt;
    if (fight.surgeWarn <= 0) fight.surge = 0.9;
  } else if (fight.surge > 0) {
    fight.surge -= dt;
    if (fight.surge <= 0) fight.nextSurgeIn = rng.range(1.6, 3.2);
  } else {
    fight.nextSurgeIn -= dt;
    if (fight.nextSurgeIn <= 0) fight.surgeWarn = 0.55;
  }

  if (reeling) {
    const surgeLoad = fight.surge > 0 ? 34 * strength : 0;
    fight.tension += (26 * strength + surgeLoad) * dt * (2 - rodControl * 0.5);
    if (fight.tension < 82) fight.distance -= dt * 13 * rodControl;
  } else {
    fight.tension -= dt * 42;
    if (fight.tension < 12) fight.distance += dt * 5; // too slack: the fish takes line back
  }
  fight.distance = Math.max(0, Math.min(112, fight.distance));
  fight.tension = Math.max(0, Math.min(100, fight.tension));
  fight.splash = Math.max(0, fight.splash - dt * 2);

  if (fight.tension >= 100) fight.done = 'snapped';
  else if (fight.distance <= 0) fight.done = 'caught';
  else if (fight.distance >= 112) fight.done = 'escaped';
  return fight.done;
}

export function tensionBand(tension) {
  if (tension >= 82) return 'danger';
  if (tension >= 45) return 'green';
  if (tension >= 18) return 'low';
  return 'slack';
}

export function fightHint(fight) {
  if (fight.surgeWarn > 0) return 'It is about to surge — let go!';
  if (fight.surge > 0) return 'SURGE! Ease off the reel!';
  if (fight.tension >= 82) return 'Line straining — release!';
  if (fight.tension < 18) return 'Too slack — reel it in!';
  return 'Steady… reel in the green.';
}
