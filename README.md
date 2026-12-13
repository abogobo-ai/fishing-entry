# ICEHOLE LEDGER — 18 species, 4 depth zones, 12 market orders, 1 glacier leviathan

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/abogobo-ai/fishing-entry/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/abogobo-ai/fishing-entry/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An original ice-fishing game for the make.fun **best fishing game**
competition. High noon on a frozen glacier lake — no lanterns, no dusk:
bright cyan ice, fish visible swimming under the clear sheet, and a ledger
that prices every catch. One static page, no build step, no network.

## How to play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
# then visit http://localhost:8080
```

- **Move** the drilled hole with the mouse or ←/→. **Click / Space** drops
  the line; **W/S** (or ↑/↓) sets the lure depth across **4 depth zones**:
  Shallows, Blue Shelf, Cold Deep, Leviathan Trench. Deeper = richer fish.
- **18 species** swim visibly under the ice, from Frost Minnow (3 🪙) to
  Trench Halibut (140 🪙) — and one **48 kg Glacier Leviathan** (900 🪙)
  patrols the trench all day.
- When a fish bites, **hold Space / mouse to reel**. The tension meter is
  the fight: green is safe, red snaps the line. Heavy fish surge — release
  to bleed tension, hold to gain line.
- Every catch is weighed, priced and written into the **ledger**. Fill
  **12 market orders** (named species, bonus coins) and spend earnings in
  the **shop**: Wide Auger, Carbon Rod, Sonar Ping, Glow Bait, Hand Winch,
  Day Lamp.
- One bright day: **3:00 of daylight**. The final ledger is your score.

## Screenshots

1. `1-fight.png` — tension fight, fish on the line under clear ice.
2. `2-ledger.png` — ledger + market orders, the day's worth so far.
3. `3-leviathan.png` — the Glacier Leviathan hooked in the trench.
4. `4-shop.png` — shop upgrades bought with the morning's coins.
