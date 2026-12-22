# Fruit Crate

A drop-and-merge fruit puzzle for your phone, drawn in a flat kagenashi style. Drag to aim, let go to drop. Two matching fruits merge into the next size up: blueberry, cherry, lime, plum, lemon, orange, mango, coconut, dragon fruit, pumpkin.

- **Swap** trades the fruit you're holding with the next one.
- **Shake** jolts the crate. You start with one and earn more by making a coconut or bigger (three at most).
- The game ends if a fruit rests over the dashed line for 3 seconds.
- The countryside behind the crate follows the time of day.

It is a small web app with no dependencies. Once opened, it caches itself and plays offline.

## Files

- `index.html`: the whole game (drawing, physics, sound, saving)
- `sw.js`: service worker that caches the game for offline play. Bump `CACHE` whenever you change any file, or installed copies won't update.
- `fonts/`: M PLUS Rounded 1c, with its licence
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: install settings and home screen icon

## Install on your phone

1. Host the repository with GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
2. Open the Pages address on your phone while online.
3. iPhone (Safari): Share → **Add to Home Screen**. Android (Chrome): menu → **Install app** or **Add to Home screen**.
4. Open it from the home screen. From then on it works with no connection.
