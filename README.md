# The Velvet Curtain — Escape the Orpheum

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lightxa/makefun-best-escape-room-game-20261221-1600-v2/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lightxa/makefun-best-escape-room-game-20261221-1600-v2/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete, original escape room game that plays offline in a desktop browser
from its own files. The show is over, the audience has gone, and someone has
locked the Orpheum's stage door from the outside — with a chain padlock, a
three-digit keypad and a tarred rope bar. You are the understudy, still in
costume, and everything you need is in the backstage room: a vanity with dead
bulbs, a poster for *The Moonlit Fox*, a costume trunk with three symbol
dials, a velvet curtain on a rusted pulley, a gramophone missing its crank,
and an upright piano with painted keys.

## How to play

- Click the glowing points in the room to examine and use things; hover shows
  a label for every hotspot. Keyboard works too: Tab to a hotspot, Enter to
  use it, `H` for a hint, `Esc` to close a close-up.
- Picked-up objects land in the inventory bar. Click an item to select it,
  then click where to use it — or simply click the right place while carrying
  it. Click the ticket stub to read it.
- The **Hint** button gives three tiers per objective: a nudge, a direction,
  then the answer. Hints and time decide your final grade.
- Open all three locks, then click the stage door to escape. **Restart**
  resets the room at any point. Sound is synthesized live (clicks, locks,
  piano, the gramophone record) and can be muted.

## The solution, briefly

1. Take the silver hairpin from the wig; pick the vanity drawer for the
   tailor's scissors.
2. The poster prints a symbol under each mask — moon, star, diamond. Set the
   trunk dials to ☾ ★ ◆ for the gramophone crank and the oil can.
3. Oil the curtain pulley and pull the rope: the painted backdrop shows a
   staff of five coloured notes, and a brass stage key hangs on a hook.
4. Wind the gramophone and learn its tune (E G A G E), then play it on the
   piano's coloured keys to open the lid compartment: a ceramic fuse and a
   torn ticket stub (ROW 4 · SEAT 9 · BOX —).
5. Seat the fuse in the fuse box; the vanity bulbs light and reveal
   greasepaint writing on the mirror: BOX 7.
6. Brass key on the padlock, scissors on the rope bar, and 7-4-9 (box, row,
   seat) on the keypad. Then out the stage door.

## Run it

No build step and no network requests: the game is plain static files.

```sh
node serve.ts        # serves game/ — then open the printed localhost address
```

Or serve the `game/` folder with any static HTTP server and open
`index.html` in a desktop browser.

To hand the entry in (copies `game/` and `screenshots/` to the output folder
and writes the judge's `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/styles.css` — page chrome, inventory, modals
- `game/src/art.js` — the whole room as one hand-built SVG scene
- `game/src/puzzles.js` — items, the lock chain, clues and tiered hints
- `game/src/audio.js` — WebAudio synth for effects, piano and gramophone
- `game/src/game.js` — state, hotspot actions, close-ups, timer, win
- `game/src/main.js` — entry point
- `screenshots/` — four real renders of the game (cover first)
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in program and kit
  library

MIT licensed; see `LICENSE`.

A note on fairness: every clue needed for the three locks is visible in the
room before it is needed, and no lock asks for information from outside the
game. A first-time player who examines everything can finish without hints;
the hint tiers exist so a stuck player can trade grade for momentum instead
of abandoning the room.
