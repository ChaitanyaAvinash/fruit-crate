# Fruit Crate

A drop-and-merge fruit puzzle for your phone, with eight art styles to switch between. Drag to aim, let go to drop. Two matching fruits merge into the next size up: blueberry, cherry, lime, plum, lemon, orange, mango, coconut, dragon fruit, pumpkin.

- **Swap** trades the fruit you're holding with the next one.
- Six **power-ups** sit under the crate. You start with two of each and keep what you don't use. Losing tops you back up to two, midnight Indian time adds two of everything (up to nine), and quests win more:
  - **Shake** jolts the whole crate.
  - **Pluck** takes out one fruit you tap.
  - **Ripen** grows one fruit you tap to the next size.
  - **Star** hands you a star fruit that merges with whatever it touches first.
  - **Sweep** clears every blueberry and cherry.
  - **Undo** takes back your last drop, merges and all. The same fruit come next, and using another power-up closes the chance.
- **Quests**: three a day (+2 of one power-up each) and three a week (+1 of everything each). They change at midnight Indian time, weekly ones on Monday. A finished quest you forgot to collect is collected for you.
- The game ends if a fruit rests over the dashed line for 3 seconds.

## Art styles

The palette button switches styles at any time, even mid-game. The first is the game's own look, and the rest are homages to real traditions:

- **Glowgrove** (Fruit Crate original, the default): a midnight garden where the fruit is lit from inside.
- **Kalamkari** (Andhra Pradesh, India): Srikalahasti cloth painting, drawn with a bamboo pen and filled with plant dyes, with a flowering tree and peacocks.
- **Kagenashi** (Japan): anime cels without shading. The countryside follows the time of day.
- **Kerala mural** (South India): five earth colours, dark contours, wide eyes, lotus borders.
- **Shuimo ink wash** (China): ink in many strengths, with "boneless" (mogu) colour washes for the fruit.
- **Stained glass** (Gothic Europe): jewel-coloured glass held in lead, with a rose window.
- **Ndebele** (South Africa): symmetrical house painting with black outlines on a white ground.
- **Tenango stitch** (Hidalgo, Mexico): dense, bright Otomi embroidery of plants and animals.

The score sign, the power-up tray, the dialogs and the lettering are painted to match each style.

To add one, append an entry to `STYLES` in `styles.js` (colours for the ten fruits and the star, plus functions for the fruit body, face, backdrop and crate frame), and entries with the same id to `UI` in `ui.js` (lettering, edging, power-up pieces) and `SONGS` in `music.js`.

## Music

Each style has its own original tune, played by instruments the code makes itself, so there are no recordings. Merges are played on the same instruments in the same key. Music and sounds have separate switches in the pause menu.

- **Glowgrove**: kalimba, glass bells and soft pads.
- **Kalamkari**: a veena-like string over a drone, in the five notes of raga Mohanam, with an eight-beat mridangam pattern.
- **Kagenashi**: whistle, electric piano and brushes.
- **Kerala mural**: flute in the notes of raga Madhyamavati, with edakka, chenda and a gong, after temple music.
- **Shuimo ink wash**: a plucked zither with bent notes, answered by a xiao flute.
- **Stained glass**: held voices moving in parallel fifths, with harp, fiddle and bell.
- **Ndebele**: guitar picking, call-and-answer voices, clapping and leg rattles.
- **Tenango stitch**: a huapango in 6/8 for violin, jarana and huapanguera, with stamped heels.

It is a small web app with no dependencies. Once opened, it caches itself and plays offline.

## Files

- `index.html`: the game (rules, physics, sound, saving)
- `styles.js`: the art styles
- `ui.js`: the controls, painted in each style
- `music.js`: instruments and tunes
- `sw.js`: service worker that caches the game for offline play. Bump `CACHE` whenever you change any file, or installed copies won't update.
- `fonts/`: M PLUS Rounded 1c for text and one display face per style, with their licence (SIL OFL)
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`: install settings and home screen icon

## Resetting everyone's progress

Change the `fc.from` number in `index.html`. Each player's saves are wiped once, the next time they open the game.

## Install on your phone

1. Host the repository with GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.
2. Open the Pages address on your phone while online.
3. iPhone (Safari): Share → **Add to Home Screen**. Android (Chrome): menu → **Install app** or **Add to Home screen**.
4. Open it from the home screen. From then on it works with no connection.
