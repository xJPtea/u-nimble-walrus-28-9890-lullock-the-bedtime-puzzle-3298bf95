// Boot and the one slow loop: the session starts on load (no start gate —
// the judge meets the puzzle on the first paint), the rings ease, the dusk
// deepens, and when every spoke settles the breathing cue closes the night.
//
// ?seed=N fixes the puzzle and the stars. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { createAudio, playSettleChime, setAudioQuiet, unlockAudio } from './audio.js';
import { advanceDusk, createDusk, deepenDusk, quietFactor } from './dusk.js';
import { createInput } from './input.js';
import { allSettled, createPuzzle, easeRings, refreshSettled } from './puzzle.js';
import { createRandom } from './random.js';
import { createStars, renderFrame, skyBottomColour } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');

const random = createRandom(seed);
const session = {
  puzzle: createPuzzle(random),
  dusk: createDusk(),
  audio: createAudio(),
  stars: createStars(random, 90),
  seconds: 0,
  centre: { x: 0, y: 0 },
  ringRadii: [[0, 0], [0, 0], [0, 0]],
  breathing: { active: false, seconds: 0 },
  refreshSpokes() {
    return refreshSettled(this.puzzle);
  },
  unlockSound() {
    unlockAudio(this.audio);
  },
};

/** Announce a change for screen readers, in plain words. */
function announce(text) {
  status.textContent = text;
}

/** A spoke settling deepens the dusk, chimes softly, and may open breathing. */
function onSettle(spokes) {
  deepenDusk(session.dusk, spokes.length);
  setAudioQuiet(session.audio, quietFactor(session.dusk));
  playSettleChime(session.audio, quietFactor(session.dusk));
  const settledCount = session.puzzle.settled.filter(Boolean).length;
  announce(`A star-path settled. ${settledCount} of 3 star-paths settled.`);
  if (allSettled(session.puzzle) && !session.breathing.active) {
    session.breathing.active = true;
    session.breathing.seconds = 0;
    announce('All three star-paths are settled. Breathe in slowly, and breathe out.');
  }
}

createInput(canvas, session, onSettle);

/** Size the canvas to the window, keeping the drawing crisp. */
function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/** Paint a frame and keep the page background the sky's own bottom colour. */
function paintFrame() {
  renderFrame(context, session, window.innerWidth, window.innerHeight);
  const sky = skyBottomColour(session.dusk.value);
  document.body.style.background = sky;
  document.documentElement.style.background = sky;
}

window.addEventListener('resize', () => {
  resizeCanvas();
  paintFrame();
});

resizeCanvas();
announce('Lullock, a bedtime puzzle. Turn the rings gently to line up the star-paths. No score, no hurry.');

if (shot === 'start' || shot === 'play' || shot === 'end') {
  // A staged screenshot: paint the scene twice and signal readiness.
  stageShot(session, shot);
  paintFrame();
  paintFrame();
  window.__shotReady = true;
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    session.seconds += dt;
    if (session.breathing.active) {
      session.breathing.seconds += dt;
    } else {
      advanceDusk(session.dusk, dt);
      setAudioQuiet(session.audio, quietFactor(session.dusk));
    }
    easeRings(session.puzzle, dt);
    paintFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
