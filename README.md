# best-card-game-dec18-entry

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rendelsu/best-card-game-dec18-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rendelsu/best-card-game-dec18-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**EMBER LEDGER — every card you burn lights the next one you play.**
A duelling card game for make.fun's "Make the best card game" bounty:
48 cards in 4 countering suits (🔥 Ember burns 🌿 Thorn, 🌿 Thorn drinks
🌊 Tide, 🌊 Tide douses 🔥 Ember, ✦ Star is wild), 12 keepers to climb,
18 relics, and a draft after every duel. The keeper's intent is always
face-up, so every hand is a decision: play it, counter it, or burn it
into Fuel that strengthens your next card. Title screen, battle table
with both hands face-up, score and life totals, draft, win and loss
screens — all in plain static files under `game/`, no build step, no
network. Sound is a tiny WebAudio synth; art is CSS and emoji.

## Run it

```sh
node main.ts
# or play it: serve game/ with any static server, e.g.
python3 -m http.server -d game 8080   # then open http://localhost:8080
```

`main.ts` (Node 22+, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`.
Outside the grader: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Controls: click a card to play it · right-click (or B, then click) to
burn it for Fuel · keys 1–9 play · Space ends the turn.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rkkz4bh8&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
