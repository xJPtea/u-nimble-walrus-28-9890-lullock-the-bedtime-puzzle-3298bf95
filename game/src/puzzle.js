// The puzzle itself: three rings of tiles, the spokes that read them, and
// the slow turning that settles a spoke. No score, no timer, no fail state:
// a spoke is either settled or still waiting.

import {
  RING_COUNT,
  SEGMENTS_PER_RING,
  SPOKE_SLOTS,
  STEP_ANGLE,
  SYMBOL_CLOUD,
  SYMBOL_CRESCENT,
  SYMBOL_DROP,
  SYMBOL_STAR,
  TURN_EASE,
} from './config.js';
import { pickInt } from './random.js';

/** The symbol each spoke wants, one per spoke, in spoke order. */
export const SPOKE_WANTS = [SYMBOL_STAR, SYMBOL_CRESCENT, SYMBOL_CLOUD];

/**
 * Deal a fresh puzzle from a seeded random source. Each ring gets a target
 * offset (the solution) and a starting offset; the tiles are placed so the
 * solution settles every spoke while the start settles none.
 */
export function createPuzzle(random) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const solution = [0, 0, 0].map(() => pickInt(random, 0, SEGMENTS_PER_RING));
    const start = [0, 0, 0].map(() => pickInt(random, 0, SEGMENTS_PER_RING));
    if (solution.every((s, i) => s === start[i])) continue;
    const tiles = [];
    for (let ring = 0; ring < RING_COUNT; ring++) {
      const row = [0, 0, 0, 0, 0, 0].map(() => pickInt(random, 0, 4));
      for (let spoke = 0; spoke < 3; spoke++) {
        const slot = (SPOKE_SLOTS[spoke] - solution[ring] + SEGMENTS_PER_RING * 2) % SEGMENTS_PER_RING;
        row[slot] = SPOKE_WANTS[spoke];
      }
      tiles.push(row);
    }
    const puzzle = {
      tiles,
      solution,
      offset: start.slice(),
      angle: start.map((step) => step * STEP_ANGLE),
      targetAngle: start.map((step) => step * STEP_ANGLE),
      selectedRing: 0,
      settled: [false, false, false],
    };
    refreshSettled(puzzle);
    if (puzzle.settled.some(Boolean)) continue;
    return puzzle;
  }
  // Fallback: a plain layout the player can always solve by turning.
  const tiles = [
    [SYMBOL_STAR, SYMBOL_DROP, SYMBOL_CRESCENT, SYMBOL_CLOUD, SYMBOL_DROP, SYMBOL_STAR],
    [SYMBOL_CLOUD, SYMBOL_STAR, SYMBOL_DROP, SYMBOL_CRESCENT, SYMBOL_STAR, SYMBOL_CLOUD],
    [SYMBOL_DROP, SYMBOL_CLOUD, SYMBOL_STAR, SYMBOL_DROP, SYMBOL_CRESCENT, SYMBOL_CLOUD],
  ];
  const puzzle = {
    tiles,
    solution: [0, 0, 0],
    offset: [1, 2, 3],
    angle: [1, 2, 3].map((s) => s * STEP_ANGLE),
    targetAngle: [1, 2, 3].map((s) => s * STEP_ANGLE),
    selectedRing: 0,
    settled: [false, false, false],
  };
  refreshSettled(puzzle);
  return puzzle;
}

/** The symbol a ring shows on a spoke right now (from its settled offset). */
export function symbolOnSpoke(puzzle, ring, spoke) {
  const slot = (SPOKE_SLOTS[spoke] - puzzle.offset[ring] + SEGMENTS_PER_RING * 2) % SEGMENTS_PER_RING;
  return puzzle.tiles[ring][slot];
}

/** A spoke is settled when every ring shows the same symbol on it. */
export function spokeSettled(puzzle, spoke) {
  const first = symbolOnSpoke(puzzle, 0, spoke);
  return symbolOnSpoke(puzzle, 1, spoke) === first && symbolOnSpoke(puzzle, 2, spoke) === first;
}

/** Recompute which spokes are settled; returns the spokes that just settled. */
export function refreshSettled(puzzle) {
  const newly = [];
  for (let spoke = 0; spoke < 3; spoke++) {
    const now = spokeSettled(puzzle, spoke);
    if (now && !puzzle.settled[spoke]) newly.push(spoke);
    puzzle.settled[spoke] = now;
  }
  return newly;
}

/** True once every spoke is settled and the session may close. */
export function allSettled(puzzle) {
  return puzzle.settled.every(Boolean);
}

/** Turn a ring one step; direction +1 is clockwise, -1 the other way. */
export function nudgeRing(puzzle, ring, direction) {
  puzzle.offset[ring] = (puzzle.offset[ring] + direction + SEGMENTS_PER_RING) % SEGMENTS_PER_RING;
  puzzle.targetAngle[ring] += direction * STEP_ANGLE;
  return refreshSettled(puzzle);
}

/** Turn a ring to an exact step (used by dragging and by screenshots). */
export function setRingOffset(puzzle, ring, step) {
  const delta = ((step - puzzle.offset[ring]) % SEGMENTS_PER_RING + SEGMENTS_PER_RING) % SEGMENTS_PER_RING;
  const signed = delta > SEGMENTS_PER_RING / 2 ? delta - SEGMENTS_PER_RING : delta;
  puzzle.offset[ring] = step;
  puzzle.targetAngle[ring] += signed * STEP_ANGLE;
  return refreshSettled(puzzle);
}

/** Ease each ring's drawn angle toward its target; call once per frame. */
export function easeRings(puzzle, dt) {
  const rate = 1 - Math.exp(-TURN_EASE * dt);
  for (let ring = 0; ring < RING_COUNT; ring++) {
    puzzle.angle[ring] += (puzzle.targetAngle[ring] - puzzle.angle[ring]) * rate;
  }
}
