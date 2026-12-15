# Bellwake

[Play Bellwake on GitHub Pages](https://short-matthew-f.github.io/bellwake/)

GitHub Pages is the primary release. Install the game from the link above to receive future updates.

A paper boat, a black cat and three notes. Sail five seas, rescue the villagers of Lantern Isle and find out what lies beyond the chart.

## Playing

- Drag anywhere to steer. Tap open water to ring the bell. Time it just before a red shot hits to send the volley back.
- Tap a chime or steer until the line appears and lift to dash. Try red triangle, blue circle, gold diamond. Change the order to discover another spell.
- Open the Songbook from Pause or Village. Play a tune in under three seconds to strengthen your summoned spirit.
- Watch for ✦ Transform when picking charms and powers. Check **Pause → Legends** for clues and the effects of your active legends. Discovered recipes stay in the Logbook.
- In Reed Bay, preview the bright islands and their paths before committing. You can reopen the chart from Pause. Markets spend the shells earned on this voyage.
- On a keyboard use the arrow keys or WASD to steer, Space to ring and Escape to pause.

## On iPhone

Open the game in Safari, choose Share and Add to Home Screen. Launch from the icon while online. Check Settings for offline readiness.

Progress is saved on this device. A different origin, browser or Home Screen installation can have separate storage. To move your progress, use **Settings → Copy save** in your old installation, then **Settings → Paste save** in your new one. File export and import work too. Keep your backup until you have checked the new copy.

## Development

The app uses classic JavaScript scripts, Canvas and SVG. Node 22 or newer runs the tests and release generator. No package installation is required.

```sh
node --test tests/*.cjs
node scripts/release.cjs
python3 -m http.server 8000 --directory dist
```

Open the local game at http://localhost:8000/. Run the release generator again after changes. It fingerprints the game and worker template, rewrites asset URLs and creates the service worker in `dist/sw.js`. Edit `scripts/worker.js` to change the worker.

## Releases

This repository is the source of truth for Bellwake. Every push to `main` runs the [Pages workflow](.github/workflows/pages.yml). It runs the tests, generates the release and publishes `dist` automatically after the checks pass. Follow the [deployment runs](https://github.com/short-matthew-f/bellwake/actions/workflows/pages.yml) to check a release.

The game checks for updates on launch, return to the foreground and reconnection. It keeps the previous offline release until every new asset passes its checksum. The game saves and reloads once the new release takes control. Choose Continue to resume a voyage.

The bundled Cinzel and Outfit fonts include their license files in `dist`.
