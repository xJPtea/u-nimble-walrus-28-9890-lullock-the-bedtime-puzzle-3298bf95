// Soft sound, generated in code with WebAudio: a low two-note pad that hums
// under the puzzle and a quiet chime when a spoke settles. Nothing plays
// until the player first touches the page, and the gain follows the dusk, so
// the session gets quieter as it gets darker. Every step is guarded: in a
// headless render the audio simply stays silent.

/** Build the sound controller; it stays idle until unlock() is called. */
export function createAudio() {
  return { context: null, padGain: null, unlocked: false };
}

/** Start the pad after a user gesture. Safe to call repeatedly. */
export function unlockAudio(audio) {
  if (audio.unlocked) return;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return;
    const context = new Ctor();
    const padGain = context.createGain();
    padGain.gain.value = 0.0;
    padGain.connect(context.destination);
    for (const frequency of [110, 164.81]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = context.createGain();
      voiceGain.gain.value = 0.5;
      voice.connect(voiceGain);
      voiceGain.connect(padGain);
      voice.start();
    }
    // Fade the pad in over four slow seconds: never a sudden sound.
    padGain.gain.linearRampToValueAtTime(0.05, context.currentTime + 4);
    audio.context = context;
    audio.padGain = padGain;
    audio.unlocked = true;
  } catch {
    audio.context = null;
    audio.padGain = null;
  }
}

/** Lower the pad as the dusk deepens. */
export function setAudioQuiet(audio, factor) {
  if (!audio.context || !audio.padGain) return;
  try {
    audio.padGain.gain.setTargetAtTime(0.05 * factor, audio.context.currentTime, 1.5);
  } catch {
    // A closed or suspended context: the session simply stays silent.
  }
}

/** A soft two-note chime when a spoke settles. */
export function playSettleChime(audio, factor) {
  if (!audio.context) return;
  try {
    const context = audio.context;
    const now = context.currentTime;
    for (const [frequency, delay] of [[523.25, 0], [783.99, 0.35]]) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0, now + delay);
      gain.gain.linearRampToValueAtTime(0.09 * factor, now + delay + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 3.2);
      voice.connect(gain);
      gain.connect(context.destination);
      voice.start(now + delay);
      voice.stop(now + delay + 3.4);
    }
  } catch {
    // Sound is decoration; a failure never disturbs the puzzle.
  }
}
