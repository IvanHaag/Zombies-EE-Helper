# Zombies EE Helper

A planner for the Call of Duty: Black Ops 7 Zombies easter eggs. It is a static site: open `index.html` in a browser, no build step.

## What's in it

For every map (Ashes of the Damned, Astra Malorum, Paradox Junction, Totenreich, Kowakujō, Rex Infernus):

- **Main quest**: the steps with their dependencies, a check-off list, and the side easter eggs shown where they become available.
- **Round plan**: the fewest-rounds schedule, showing which steps share a round and which need a round flip.
- **Map**: an interactive map with pins for steps and side easter eggs. Drop in your own image, or ship one as `img/<map-id>.jpg|png|webp`.
- **Co-op split**: which steps can run in parallel and how to divide them between players.
- **Loadout**: weapons, lethal, tactical and field upgrade.
- **Side EEs**, **Boss**, **Toy**, **Cursed relics**.
- **Tools**: puzzle solvers, for example the Totenreich uranium claw grid, the Kowakujō scroll lights-out puzzle, the flags puzzle and the murder board.

Progress is saved in the browser's localStorage.

## Layout

- `index.html`: the entry point
- `css/style.css`
- `data/<map>.js`: steps, loadouts, side EEs per map; `super.js`, `pins.js`, `relics.js`
- `js/app.js`: routing, tabs and the round scheduler
- `js/tools.js`: the puzzle solvers
- `js/map.js`: the interactive map

Steps where the guides disagree carry a ⚠ verify note.
