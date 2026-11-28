// Input: drag a ring around its centre, click a ring to nudge it one step,
// or use the arrow keys (left/right turn the chosen ring, up/down choose a
// ring). Everything moves one slow step at a time.

import { STEP_ANGLE } from './config.js';
import { nudgeRing } from './puzzle.js';

/** The ring whose radius a point sits on, or -1 when it sits on none. */
export function ringAtPoint(centre, radii, x, y) {
  const dx = x - centre.x;
  const dy = y - centre.y;
  const distance = Math.hypot(dx, dy);
  for (let ring = 0; ring < radii.length; ring++) {
    const [inner, outer] = radii[ring];
    if (distance >= inner && distance <= outer) return ring;
  }
  return -1;
}

/** Attach pointer and keyboard input to the canvas. */
export function createInput(canvas, session, onSettle) {
  const state = { draggingRing: -1, lastAngle: 0, moved: false };

  function pointAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - session.centre.x;
    const y = event.clientY - rect.top - session.centre.y;
    return Math.atan2(y, x);
  }

  function settle(spokes) {
    if (spokes.length > 0) onSettle(spokes);
  }

  canvas.addEventListener('pointerdown', (event) => {
    session.unlockSound();
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const ring = ringAtPoint(session.centre, session.ringRadii, x, y);
    if (ring === -1) return;
    session.puzzle.selectedRing = ring;
    state.draggingRing = ring;
    state.lastAngle = pointAngle(event);
    state.moved = false;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (state.draggingRing === -1) return;
    const angle = pointAngle(event);
    let delta = angle - state.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    if (Math.abs(delta) < 0.02) return;
    state.moved = true;
    state.lastAngle = angle;
    const puzzle = session.puzzle;
    puzzle.targetAngle[state.draggingRing] += delta;
    // When the drag passes a whole step, commit it and check the spokes.
    const steps = Math.round(puzzle.targetAngle[state.draggingRing] / STEP_ANGLE);
    if (steps !== puzzle.offset[state.draggingRing]) {
      puzzle.offset[state.draggingRing] =
        ((steps % 6) + 6) % 6;
      settle(session.refreshSpokes());
    }
  });

  canvas.addEventListener('pointerup', (event) => {
    if (state.draggingRing === -1) return;
    const ring = state.draggingRing;
    state.draggingRing = -1;
    if (state.moved) {
      // Snap the ring to the nearest whole step.
      const puzzle = session.puzzle;
      const steps = Math.round(puzzle.targetAngle[ring] / STEP_ANGLE);
      puzzle.offset[ring] = ((steps % 6) + 6) % 6;
      puzzle.targetAngle[ring] = steps * STEP_ANGLE;
      settle(session.refreshSpokes());
      return;
    }
    // A plain click nudges the ring one gentle step clockwise.
    settle(nudgeRing(session.puzzle, ring, 1));
    event.preventDefault();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'
      && event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    session.unlockSound();
    const puzzle = session.puzzle;
    if (event.key === 'ArrowLeft') settle(nudgeRing(puzzle, puzzle.selectedRing, -1));
    if (event.key === 'ArrowRight') settle(nudgeRing(puzzle, puzzle.selectedRing, 1));
    if (event.key === 'ArrowUp') puzzle.selectedRing = (puzzle.selectedRing + 2) % 3;
    if (event.key === 'ArrowDown') puzzle.selectedRing = (puzzle.selectedRing + 1) % 3;
  });

  return state;
}
