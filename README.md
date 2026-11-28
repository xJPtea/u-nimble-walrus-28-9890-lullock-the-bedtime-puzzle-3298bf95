# Lullock — a bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/xJPtea/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/xJPtea/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An original bedtime puzzle for the make.fun
[Lullock bounty](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
Three rings of moon and star tiles turn slowly around a sleeping moon. Line
up the same symbol on all three rings along a star-path and it settles with
a soft glow and a quiet chime. As the spokes settle, the scene gradually
dims and the sound gradually quiets. When all three star-paths are settled,
the session closes on a short breathing cue: breathe in, breathe out, sleep
well. No score, no timer, no fail state, no fast action.

## Play

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Drag a ring to turn it, click a ring to nudge it one step, or use the arrow
keys (left/right turn the chosen ring, up/down choose a ring). The session
starts on load. Add `?shot=start|play|end&seed=1` to see the three stages
of a session.

## Files

- `game/index.html` — the page; `game/src/` holds the game, one file per job
  (`config`, `random`, `puzzle`, `dusk`, `audio`, `input`, `render`,
  `shots`, `main`).
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` and
  writes `dossier.json`.
- `screenshots/` — three real renders of the app: start, mid-session, and
  the breathing cue.

## License

MIT — see `LICENSE`.
