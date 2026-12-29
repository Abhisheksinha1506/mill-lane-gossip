# Mill Lane Gossip

![Concept art: A tiny isometric town buzzes with gossip: the baker, the mayor and a ghost by the old mill.](docs/concept-art.svg)

Follow gossip, pick your side and steer three small-town scandals through branching choices.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://mill-lane-gossip.vercel.app

![mill-lane-gossip Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["house, tree, paintTown, begin"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Three.js"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- Three town "affairs" (plots), each a chain of four branching tasks:
  The Baker's Missing Flour, The Mayor's Midlife Crisis, and The Ghost
  of Mill Lane.
- Per-task timers — running out forces a fail penalty (-3 karma,
  -25 score) and advances the affair.
- Isometric diamond-tile town backdrop with seasonal color tints and
  procedural houses, plus a full decision log.

## How to play / controls

Open `game/index.html` in any modern browser.

- **ENTER / SPACE** — advance introductions, interstitials, and
  plot-end screens.
- **1–4** — select a task choice when the affair card is shown.

Each task shows a title, narrative text, and a countdown bar. Pick a
numbered choice before time runs out; every choice changes karma,
score, and possibly the season, and some spread gossip. Resolve all
tasks in a plot to finish the affair — three plots win the game.

## Getting started / run

No build step, dependencies, bundler, or network access. Open
`game/index.html` directly in a browser. To run the verification suite:

```
node --check game/js/*.js game/tests/*.js
node game/tests/smoke.js
```

The smoke suite runs 24 headless checks covering data sanity, plot and
task flow, choice effects, route validation, timeout penalties, gossip,
full three-plot victories on two different choice paths, status tiers,
and decision-log accumulation.

## Game content

- **Plot 1 — The Baker's Missing Flour**: Marla's "haunted" bakery —
  night-shift workers, a storeroom mystery, and a choice between a
  heartwarming exposé and a profitable ghost story.
- **Plot 2 — The Mayor's Midlife Crisis**: a motorcycle, a boat with no
  lake, a telescope aimed at a councilman's garden, and a vote on his
  future.
- **Plot 3 — The Ghost of Mill Lane**: lights, flowers, and a bell
  removed in 1974 — and old Tomas quietly keeping watch.

Every affair offers both sympathetic and mercenary routes with real
karma-versus-score tradeoffs, so replaying with different choices
produces different endings and a different town legend status.

## Project structure

- `game/js/data.js` — the three plots, all tasks, choices, karma/score/
  season deltas, gossip lines, and status names. All scenario content
  lives here.
- `game/js/sim.js` — pure simulation: plot/task state machine,
  timers, effects application, status derivation, and win/lose flow.
  No DOM access, fully headless-testable.
- `game/js/render.js` — canvas renderer: isometric town backdrop,
  seasonal tints, affair panel, choice cards, timer bar, gossip ticker,
  and HUD.
- `game/js/game.js` — keyboard input and requestAnimationFrame shell.
- `game/tests/smoke.js` — 24 headless checks.
- `docs/` — build plan, playtest notes, known issues.

## Roadmap / known issues

See `docs/KNOWN_ISSUES.md`.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
