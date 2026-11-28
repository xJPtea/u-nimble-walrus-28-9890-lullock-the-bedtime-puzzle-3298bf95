// Lullock: the bedtime puzzle that dims you to sleep.
// Shared constants: rings, symbols, colours, and the slow timings that keep
// the whole session unhurried.

/** Segments on each ring; three spokes sit 120 degrees apart, on slots 0, 2, 4. */
export const SEGMENTS_PER_RING = 6;
export const RING_COUNT = 3;
/** Spoke angles in radians, measured from east, clockwise (canvas y-down). */
export const SPOKE_ANGLES = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
/** The angular slot each spoke reads (segment 0 starts at east). */
export const SPOKE_SLOTS = [0, 2, 4];

/** The four tile symbols, drawn by render.js. */
export const SYMBOL_CRESCENT = 0;
export const SYMBOL_STAR = 1;
export const SYMBOL_CLOUD = 2;
export const SYMBOL_DROP = 3;
export const SYMBOL_NAMES = ['crescent', 'star', 'cloud', 'drop'];

/** One full turn of a ring is six steps; a nudge moves one step. */
export const STEP_ANGLE = (Math.PI * 2) / SEGMENTS_PER_RING;
/** How fast a ring eases toward its target angle (per second, exponential). */
export const TURN_EASE = 2.2;
/** Dusk gained per settled spoke, on top of the slow drift with time. */
export const DUSK_PER_SPOKE = 0.12;
/** Seconds of session time for dusk to drift from bright to fully dim. */
export const DUSK_DRIFT_SECONDS = 360;
/** One slow breath: seconds in, seconds out. */
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 5;
/** Breaths before the closing line appears. */
export const BREATHS_BEFORE_SLEEP = 3;

/** Soft night palette; dusk darkens everything toward the deep end. */
export const PALETTE = {
  skyTop: '#2c3a63',
  skyBottom: '#141b33',
  skyTopDim: '#0d1226',
  skyBottomDim: '#05070f',
  moon: '#f4ead2',
  moonGlow: 'rgba(244, 234, 210, 0.35)',
  tileA: '#3d4d78',
  tileB: '#46567f',
  tileLine: 'rgba(220, 228, 255, 0.28)',
  symbol: '#e8ecff',
  symbolDim: '#9aa5c8',
  ringPick: 'rgba(244, 234, 210, 0.85)',
  spokeGlow: 'rgba(244, 214, 140, 0.9)',
  text: '#eef1ff',
  textSoft: '#b9c1de',
  breathRing: '#f4ead2',
};
