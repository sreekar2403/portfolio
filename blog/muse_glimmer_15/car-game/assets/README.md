# Assets — Placeholder

No external image files are used in this game.

All graphics are generated procedurally:
- Player & AI cars: Canvas 2D rectangles, circles, triangles, glow
- Road / grass / trees: Canvas 2D shapes + CSS
- Speedometer, HUD, screens: Canvas 2D + CSS neon styling
- Sound: Web Audio API synthesis (no audio files)

If you want to add sprites later, place them here and load them
in `js/game.js` with `new Image()` — the current build works
with zero assets.
