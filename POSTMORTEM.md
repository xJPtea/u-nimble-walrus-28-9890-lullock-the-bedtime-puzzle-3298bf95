# Lullock — postmortem (draft; parent finalizes after submit)

## What worked
- The core mechanic came together fast: three rings of six tiles, three
  spokes 120° apart, one step per nudge. The 6-segment / 120° geometry makes
  spokes read exactly on tile slots, so alignment is unambiguous on screen.
- Seeded dealing with a retry loop guarantees a solvable puzzle whose start
  settles no spoke — verified live in the start screenshot (0 dots filled).
- The `?shot=` staging shows three genuinely different stages: bright start,
  dimmed middle with exactly one spoke settled, dark breathing cue.
- Screenshots are real headless-Chrome renders of the app's own code, all
  1280x800 JPEGs well under 256 KiB.

## What failed
- First screenshot run was blank: `shots.js` imported `SPOKE_WANTS` from
  `config.js` while it lives in `puzzle.js`. The console error named the exact
  module; fixed by moving the import. Lesson: run the browser render before
  assuming the module graph is right.
- Headless Chrome's viewport is 1280x713 inside a 1280x800 window, so the
  first screenshots had a lighter 87 px band at the bottom in the dimmed
  shots. Fixed by painting the page (`html` and `body`) background with the
  sky's bottom colour every frame.
- `/opt/meta-chromium/chrome` refuses to start in this VM (WebGL domain
  policy error); `~/chrome-linux64/chrome` works fine for screenshots.

## What skill to improve
- Verify the render loop against the real headless viewport size early, not
  after screenshots are taken: viewport vs window size is a recurring trap.
- Keep cross-file exports in one obvious home (constants in `config.js`,
  puzzle rules in `puzzle.js`) and check imports with a headless console
  run as soon as a new module is added.
