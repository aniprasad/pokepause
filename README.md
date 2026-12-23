# PokéPause

Play a cartoon break in your browser. Guess the silhouette in 15 seconds, or
let the buzzer check the name you've typed. A single typo counts when it
identifies only one answer.

Sound starts muted. Turn on the speaker before you play to hear an original
musical question, three final ticks and an answering fanfare, even on a miss.
The music is synthesized in the browser. The silhouette appears immediately.
Submitting or reaching the buzzer locks in the result and reveals the answer
in place. The blue results screen, score and controls return after the
1.75-second fanfare, even when muted.
Animations respect your device's reduced motion setting.

Everyone on the same roster gets the same daily round at midnight UTC.
Results stay in the current browser; practice rounds don't affect daily stats.

## Run locally

Use Node.js 22.12+ or 24+ and npm.

```sh
npm ci
npm run dev
```

`npm run check` checks Svelte and TypeScript. `npm test` runs the game-rule
tests. `npm run build` generates the static site in `dist` with relative asset
paths for project hosting. Use `npm run preview` to serve that build locally.

## Local artwork

The development server prefers the Gen I–VI illustrations, then the Kanto
sprites, then the seven original animals. Each roster has separate scores.
Both imported packs stay in Git-ignored directories under `src/art`. A static
build always uses the animal illustrations.

### Generations I–VI

Use the **Organized** 7z archive with Python 3.10+ and Pillow with WebP support:

```powershell
python -m pip install Pillow "py7zr>=1.1.4,<2"
python .\scripts\import_artwork.py ".\Sugimori Pokémon Gen1-9 DLC3 Organized.7z"
npm run dev
```

The importer selects the 721 numbered PNGs directly inside the first six
generation folders under `Pokémon By Generation`. It skips alternate artwork,
forms and later generations. It crops transparent margins without upscaling and
writes individual WebP files and a shuffled index to `illustrations.local`.
The game loads just the three starters and the next puzzle before play.
Run `python -B -m unittest discover -s scripts` to test the importer with
small generated images, without the archive.

To switch back, move `illustrations.local` out of the project and restart the
server. The original archive and any previous Kanto pack are left untouched.

### Kanto sprites

With Python 3.10+ and Pillow installed, supply the Generation I archive with
the Pokémon Yellow Game Boy Color front sprites:

```powershell
python .\scripts\import_kanto.py .\generation-1.tar.gz
npm run dev
```

The importer reads only `pokemon/main-sprites/yellow/gbc/1.png` through
`151.png`, removes edge-connected white backgrounds and writes a shuffled
roster to `src/art/kanto.local/roster.json`. To return to the animal playtest,
move both local packs out of the project and restart the server.
