[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/penningtonfdangelog-design/word-shrink/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/penningtonfdangelog-design/word-shrink/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Shrink

A small, complete word game with a twist: instead of guessing a word, you **shrink**
one — toward a target. Built for [make.fun's "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
($100, 10 paid places, 1st place $30).

## How it plays

Each round starts on a 7-letter word **and a riddle**. Every move takes exactly
**one letter out**, and what is left must still be a real word. Shrink it down to
3 letters — but only the riddle's word pays the round bonus:

```
STARING → STRING → STING → SING → SIN   (riddle: "a small wrongdoing")
```

Five rounds make a game, drawn from 19 chains. The clock gives you 75 seconds a
round: a right move adds 3 seconds, a wrong move costs 5, and three wrong moves end
the round early.

**The twist — every round has a target.** Reach the riddle's word and the round
pays +50 target bonus on top of the +100 round bonus and the time bonus; shrink to
any other 3-letter word and you score only the moves. A perfect round (target hit,
no miss, no hint) pays +100 more. So every move is a choice: play safe toward the
target, or chase the gold.

**The gamble — the gold letter pays double.** One letter in every word is gold,
and taking it out doubles that move's points. But the gold letter is a random real
move, not the safe path, so chasing it can lead you away from the target. A hint
(H) lights one real way down toward the target for 15 points, and every third
straight correct move pays a +50 streak bonus. Each letter also carries its
Scrabble value, so long words and rare letters are worth more.

## Controls

- **Mouse:** click a letter to take it out; click the Hint / Pause / Restart buttons.
- **Keyboard:** ← → pick a letter, Enter drops it, 1–9 drops that letter at once,
  H hint (−15), P pause, R restart the round, Space starts / moves on.

The how-to-play screen in the game itself shows the rules, the controls and the
twist, and the play screen shows the riddle, the shrink so far, the ways down, the
clock and the streak.

## Run it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open the page in desktop Chrome and play with keyboard and mouse. The game is
plain static files under `game/` — no build step, no library, no network request.

`main.ts` (Node 22, standard library only) hands the entry in: it copies `game/`
and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library. Outside the grader, `MAKEFUN_OUTPUT_DIR` stands
in for `/output`.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, status line, one module script |
| `game/src/main.js` | Boot and the one loop; `?shot=` stages screenshot scenes |
| `game/src/game.js` | The rules: rounds, moves, scoring, clock, hints |
| `game/src/words.js` | The dictionary, the round chains and the letter values |
| `game/src/render.js` | Drawing only: screens, tiles, HUD, panels |
| `game/src/input.js` | Keyboard and pointer input, as an event queue |
| `game/src/shots.js` | The four screenshot scenes, played by the real rules |
| `game/src/config.js` | Every tuning number and colour in one place |
| `game/src/random.js` | Seeded random (mulberry32), so scenes repeat |
| `main.ts` | The entrypoint: copies the game, writes the dossier |
| `serve.ts` | A tiny static server for local play |
| `shots.json` | The four screenshots and the URL that stages each one |
| `vendor/makefun-game.ts` | The make.fun dossier library, copied unchanged from the kit |

## License

MIT. See `LICENSE`.
