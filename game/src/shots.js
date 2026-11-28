// The screenshot stages behind ?shot=start|play|end. Each one is the real
// session advanced to a fixed point, so a shot shows what a player really
// sees at that stage, and the same seed always gives the same frame.

import { setDusk } from './dusk.js';
import { allSettled, setRingOffset, SPOKE_WANTS } from './puzzle.js';
import { SEGMENTS_PER_RING, SPOKE_SLOTS } from './config.js';

/**
 * Count the spokes that would settle if the third ring sat at `offset`
 * while the first two sit at their solution.
 */
function settledWithThirdRing(puzzle, offset) {
  let count = 0;
  for (let spoke = 0; spoke < 3; spoke++) {
    const slot = (SPOKE_SLOTS[spoke] - offset + SEGMENTS_PER_RING * 2) % SEGMENTS_PER_RING;
    if (puzzle.tiles[2][slot] === SPOKE_WANTS[spoke]) count++;
  }
  return count;
}

/**
 * Stage a shot on the session: fix the dusk, turn the rings to a real
 * mid-session position, and (for end) open the breathing cue. The caller
 * then paints the frame and sets window.__shotReady.
 */
export function stageShot(session, shot) {
  const { puzzle, dusk } = session;
  if (shot === 'start') {
    setDusk(dusk, 0);
    snapRings(puzzle);
    return;
  }
  if (shot === 'play') {
    // Turn the first two rings to their solution, then pick a third-ring
    // offset that settles exactly one spoke: the middle of a session.
    setRingOffset(puzzle, 0, puzzle.solution[0]);
    setRingOffset(puzzle, 1, puzzle.solution[1]);
    let third = puzzle.offset[2];
    for (let offset = 0; offset < SEGMENTS_PER_RING; offset++) {
      if (offset !== puzzle.solution[2] && settledWithThirdRing(puzzle, offset) === 1) {
        third = offset;
        break;
      }
    }
    setRingOffset(puzzle, 2, third);
    snapRings(puzzle);
    setDusk(dusk, 0.55);
    session.seconds = 200;
    return;
  }
  if (shot === 'end') {
    // Settle every spoke and open the breathing cue, mid-inhale, in the dark.
    for (let ring = 0; ring < 3; ring++) setRingOffset(puzzle, ring, puzzle.solution[ring]);
    snapRings(puzzle);
    setDusk(dusk, 0.92);
    session.seconds = 360;
    session.breathing.active = true;
    // Mid-inhale: the circle is half grown and the words read "Breathe in…".
    session.breathing.seconds = 2;
    return;
  }
}

/** Skip the turning ease so a staged frame is already at rest. */
export function snapRings(puzzle) {
  for (let ring = 0; ring < 3; ring++) puzzle.angle[ring] = puzzle.targetAngle[ring];
}

/** True when the staged session is the breathing cue (used by main). */
export function shotIsBreathing(shot, puzzle) {
  return shot === 'end' || allSettled(puzzle);
}
