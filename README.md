# Twinlight Atelier — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ikiroki15-web/entry-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ikiroki15-web/entry-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game in four hand-painted scenes — a harbor at first
light, a glasshouse of cats, a lantern night market, and an observatory
above the pines. Every picture is drawn procedurally on canvas; there are
no image assets and no network requests.

## Play

Serve the `game/` folder with any static server, or:

```sh
node serve.ts   # then open http://localhost:8080
```

Click a difference in either picture. Keyboard: arrow keys move the
reticle, Tab switches picture, Enter guesses, H hint, R restart,
P pause, M mute, 1–4 scene tabs. Wrong clicks cost points and time;
combos and leftover time raise the score.

## Layout

- `game/index.html` + `game/src/` — the game (`scenes.js` catalogue,
  `paint.js` procedural painters, `main.js` hunt logic, `audio.js` chimes)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `screenshots/` — four real renders of the game, cover first
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed. Built for the make.fun spot-the-difference bounty:
https://make.fun/c/best-spot-the-difference-game-20261216-0400
