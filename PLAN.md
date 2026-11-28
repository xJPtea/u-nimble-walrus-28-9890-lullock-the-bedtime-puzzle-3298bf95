# Lullock — technical plan

## Entry type
program/v1 game bounty. A complete, original, static web app under `game/`
(no build step, no network, no external library). One slow rotating puzzle
session that dims and quiets, then closes on a short breathing cue.

## The game (own design)
**"The Moonlit Rings"** — three concentric rings of moon/star tiles orbit a
sleeping moon. Each ring holds 8 tiles (crescent, star, cloud, drop). The
player turns a ring slowly — drag it around, click it to nudge one step, or
use arrow keys (left/right turn the chosen ring, up/down choose a ring).
Three radial star-paths (spokes) cross the rings. When all three rings show
the same symbol on a spoke, that spoke settles with a soft glow and a quiet
chime. When all three spokes settle, the puzzle fades and the session closes
on a breathing cue: a slow circle breathing in and out, "Breathe in…
breathe out… Sleep well."

No score, no timer, no fail state, no fast action. Rings ease toward their
target angle at a gentle pace; nothing flashes or startles.

## Dimming and quieting
A `dusk` value (0 → 1) grows slowly with session time and a little with each
settled spoke. It darkens the sky overlay, dims the tiles, and lowers the
WebAudio gain smoothly. The breathing cue runs at full dusk.

## Stack
- Plain HTML + CSS + ES modules, canvas 2D only, WebAudio sine tones
  generated in code. All art drawn in code; no images, fonts, or sounds
  loaded from files.
- `?shot=start|play|end&seed=1` stages deterministic scenes for
  screenshots: start (bright, fresh puzzle), play (mid-session, visibly
  dimmed, one spoke settled), end (breathing cue, dark).

## Key files
- `game/index.html` — canvas shell, loads `src/main.js`
- `game/src/config.js` — rings, symbols, colours, timings
- `game/src/random.js` — seeded RNG (mulberry32)
- `game/src/puzzle.js` — ring state, turning, spoke-settle checks
- `game/src/dusk.js` — dimming / quieting progression
- `game/src/audio.js` — soft WebAudio pad + settle chime, gesture-gated
- `game/src/input.js` — drag, click-nudge, arrow keys
- `game/src/render.js` — sky, stars, rings, moon, HUD, breathing circle
- `game/src/shots.js` — deterministic `?shot=` staging
- `game/src/main.js` — boot + animation loop
- `main.ts` — hand-in program (copy game/ + screenshots/, write dossier.json)
- `vendor/makefun-game.ts` — house dossier library, unchanged from the kit

## Judging rule (from the brief)
Judge compares dossiers two at a time: (1) a complete bedtime puzzle game
shown in screenshots — one slow rotating puzzle, dims and quiets, ends on a
breathing cue, no score/timer/fail/fast action; (2) calm, unhurried feel;
(3) smooth dimming/quieting, bright opening to dim end, clear breathing
cue; (4) original soft art, low-contrast palette readable as it darkens;
(5) source split into small files with one clear job each.

## Risks
- Screenshots must read at contact-sheet size: keep the title, the rings,
  and the breathing circle large and high-contrast in each stage.
- Headless Chrome must render without console errors: guard all audio
  behind try/catch and user-gesture rules; never assume AudioContext exists.
- Dossier text cap (160 KiB): keep sources compact; total source is small.
- The judge never runs the app, so the three screenshots must each tell one
  stage of the session at a glance: bright start, dimmed middle, breathing end.
