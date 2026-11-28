// Dusk: the slow dimming and quieting of the session. It drifts upward with
// time and jumps a little each time a spoke settles, never suddenly, and it
// never goes back down.

import { DUSK_DRIFT_SECONDS, DUSK_PER_SPOKE } from './config.js';

/** A fresh dusk state: bright morning of the session. */
export function createDusk() {
  return { value: 0, seconds: 0 };
}

/** Advance dusk by a frame of session time. */
export function advanceDusk(dusk, dt) {
  dusk.seconds += dt;
  const drifted = Math.min(1, dusk.seconds / DUSK_DRIFT_SECONDS);
  dusk.value = Math.max(dusk.value, drifted);
}

/** A settled spoke deepens the dusk a little. */
export function deepenDusk(dusk, spokes) {
  dusk.value = Math.min(1, dusk.value + DUSK_PER_SPOKE * spokes);
}

/** Fix dusk at a value (screenshot stages use this). */
export function setDusk(dusk, value) {
  dusk.value = Math.max(0, Math.min(1, value));
}

/** The audio gain multiplier at the current dusk: quieter as it darkens. */
export function quietFactor(dusk) {
  return 1 - dusk.value * 0.7;
}
