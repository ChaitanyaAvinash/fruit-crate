# Fruit Crate

A drop-and-merge fruit puzzle for your phone. Drag to aim, let go to drop. Two matching fruits squash into the next size up: blueberry → cherry → lime → plum → lemon → orange → mango → coconut → dragon fruit → pumpkin. Keep the crate below the dashed line.

It is a small web app with no dependencies. Once opened, it caches itself and plays offline.

## Files

- `index.html`: the whole game (drawing, physics, sound, saving)
- `sw.js`: service worker that caches the game for offline play. Bump `CACHE` when you change a file.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: install settings and home screen icon

## Install on your phone

1. Host the repository with GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
2. Open the Pages address on your phone while online.
3. iPhone (Safari): Share → **Add to Home Screen**. Android (Chrome): menu → **Install app** or **Add to Home screen**.
4. Open it from the home screen. From then on it works with no connection.
